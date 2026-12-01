<script>
  import { BOARD_SIZE, isValidShot, sunkShips } from '@wenjuncai1390/arcade-core';
  import { COLUMNS, squareName } from '#lib/battleship.js';
  import Mark from './Mark.svelte';

  let { board, label, target = false, canFire = false } = $props();

  const axis = Array.from({ length: BOARD_SIZE }, (_, i) => i);

  const cells = $derived.by(() => {
    const ships = new Map();
    for (const ship of board.ships) {
      for (const cell of ship.cells) ships.set(`${cell.x},${cell.y}`, ship.name);
    }
    const sunk = new Set(sunkShips(board).flatMap((ship) => ship.cells.map((cell) => `${cell.x},${cell.y}`)));
    const shots = new Map(board.shots.map((shot) => [`${shot.x},${shot.y}`, shot]));

    return axis.flatMap((y) =>
      axis.map((x) => {
        const key = `${x},${y}`;
        const shot = shots.get(key);
        const ship = ships.get(key) ?? null;
        const state = sunk.has(key) ? 'sunk' : shot ? (shot.hit ? 'hit' : 'miss') : 'open';
        return { x, y, key, ship, state };
      }),
    );
  });

  function describe(cell) {
    const name = squareName(cell.x, cell.y);
    if (cell.state === 'sunk') return `${name}, sunk ${cell.ship}`;
    if (cell.state === 'hit') return `${name}, hit`;
    if (cell.state === 'miss') return `${name}, miss`;
    if (target) return `${name}, not fired at`;
    return cell.ship ? `${name}, your ${cell.ship}` : `${name}, open water`;
  }
</script>

<div class="board" class:target role="group" aria-label={label}>
  <span class="corner" aria-hidden="true"></span>
  {#each axis as x (x)}
    <span class="axis" aria-hidden="true">{COLUMNS[x]}</span>
  {/each}

  {#each axis as y (y)}
    <span class="axis" aria-hidden="true">{y + 1}</span>
    {#each cells.slice(y * BOARD_SIZE, (y + 1) * BOARD_SIZE) as cell (cell.key)}
      {#if target}
        <button
          class="cell {cell.state}"
          type="submit"
          name="target"
          value={cell.key}
          disabled={!canFire || !isValidShot(board, cell.x, cell.y)}
          aria-label={describe(cell)}
        >
          {#if cell.state !== 'open'}<Mark state={cell.state} />{/if}
        </button>
      {:else}
        <span class="cell {cell.state}" class:ship={cell.ship} role="img" aria-label={describe(cell)}>
          {#if cell.state !== 'open'}
            <Mark state={cell.state} />
          {:else if cell.ship}
            <Mark state="ship" />
          {/if}
        </span>
      {/if}
    {/each}
  {/each}
</div>

<style>
  .board {
    display: grid;
    grid-template-columns: 1.25rem repeat(10, 1fr);
    gap: 2px;
    width: min(100%, 26rem);
  }

  .corner,
  .axis {
    display: grid;
    place-items: center;
    color: var(--color-text-muted);
    font-size: var(--text-xs);
    font-weight: 700;
  }

  .cell {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    min-width: 0;
    padding: 0;
    background-color: var(--color-surface-raised);
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text);
  }

  .cell.ship {
    background-color: var(--color-neutral-700);
    border-color: var(--color-text-muted);
  }

  .cell.miss {
    color: var(--color-text-muted);
  }

  .cell.hit {
    color: var(--color-accent);
  }

  .cell.sunk {
    background-color: var(--color-bg);
    border-color: var(--color-danger);
    color: var(--color-danger);
  }

  button.cell {
    font: inherit;
  }

  button.cell:enabled {
    cursor: crosshair;
  }

  button.cell:enabled:hover,
  button.cell:enabled:focus-visible {
    background-color: var(--color-accent-soft);
    border-color: var(--color-accent);
    outline: 3px solid var(--color-accent);
    outline-offset: 1px;
  }
</style>
