<script>
  import { enhance } from '$app/forms';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import { FLEET, isGameComplete, sunkShips } from '@wenjuncai1390/arcade-core';
  import { opponentOf, squareName } from '#lib/battleship.js';
  import Board from './Board.svelte';
  import Mark from './Mark.svelte';

  let { game, form, user } = $props();

  let firing = $state(false);
  let joining = $state(false);

  const seat = $derived(game.seat);
  const playing = $derived(seat !== -1);
  const opponent = $derived(opponentOf(game));
  const myTurn = $derived(game.status === 'playing' && game.turn === seat);
  const winner = $derived(game.winner === null ? null : game.players[game.winner]);

  const headline = $derived.by(() => {
    if (game.status === 'waiting') {
      return playing ? 'Waiting for an opponent' : `${game.players[0].name} is looking for an opponent`;
    }
    if (game.status === 'playing') {
      return myTurn ? 'Your turn' : `${opponent.name}’s turn`;
    }
    if (game.winner === seat) return 'You won!';
    return playing ? 'You lost' : `${winner.name} won`;
  });

  const detail = $derived.by(() => {
    if (game.status === 'waiting') {
      return playing
        ? 'Send this page’s address to a friend. The game starts when they join, and you fire first.'
        : 'Join to play. Your fleet is already in position.';
    }
    if (game.status === 'playing') {
      return myTurn
        ? 'Pick a square in the enemy waters to fire at it.'
        : 'The board does not update by itself. Refresh to see their move.';
    }
    if (game.winner === seat) return `You sank every one of ${opponent.name}’s ships.`;
    return playing ? `${winner.name} sank your whole fleet.` : 'This game is over.';
  });

  const lastShot = $derived.by(() => {
    if (!form?.shot) return '';
    const { x, y, hit, sunk } = form.shot;
    const result = `${squareName(x, y)}: ${hit ? 'hit' : 'miss'}.`;
    return sunk ? `${result} You sank their ${sunk}!` : result;
  });

  const boards = $derived.by(() => {
    if (playing) {
      return [
        {
          board: game.boards[1 - seat],
          title: 'Enemy waters',
          label: opponent ? `Enemy waters, ${opponent.name}’s board` : 'Enemy waters',
          target: true,
        },
        { board: game.boards[seat], title: 'Your fleet', label: 'Your fleet', target: false },
      ];
    }
    if (game.status === 'finished') {
      return game.players.map((player, index) => ({
        board: game.boards[index],
        title: `${player.name}’s fleet`,
        label: `${player.name}’s fleet`,
        target: false,
      }));
    }
    return [];
  });

  function fleetStatus(board) {
    if (isGameComplete(board)) return 'Every ship is sunk';
    return `${sunkShips(board).length} of ${FLEET.length} ships sunk`;
  }
</script>

<section class="status card" class:finished={game.status === 'finished'} aria-labelledby="status-heading">
  <p class="badge">{game.status}</p>
  <h2 id="status-heading">{headline}</h2>
  <p>{detail}</p>

  {#if game.status === 'playing' && !myTurn && playing}
    <a class="button button--secondary" href={page.url.pathname} data-sveltekit-reload>Refresh</a>
  {/if}

  {#if game.status === 'waiting' && !playing && user}
    <form
      method="POST"
      action="?/join"
      use:enhance={() => {
        joining = true;
        return async ({ update }) => {
          await update();
          joining = false;
        };
      }}
    >
      <button class="button button--primary" type="submit" disabled={joining}>
        {joining ? 'Joining…' : 'Join this game'}
      </button>
    </form>
  {/if}

  <p class="shot-result" role="status">{firing ? 'Firing…' : lastShot}</p>

  {#if form?.error}
    <p class="form-error" role="alert">{form.error}</p>
  {/if}
</section>

{#if boards.length > 0}
  <div class="boards">
    {#each boards as item, index (item.title)}
      <section class="board-panel" class:target={item.target} aria-labelledby="board-{index}-heading">
        <h2 id="board-{index}-heading">{item.title}</h2>
        {#if item.target}
          <form
            method="POST"
            action="?/fire"
            use:enhance={() => {
              firing = true;
              return async ({ update }) => {
                await update({ invalidateAll: false });
                firing = false;
              };
            }}
          >
            <Board board={item.board} label={item.label} target canFire={myTurn && !firing} />
          </form>
        {:else}
          <Board board={item.board} label={item.label} />
        {/if}
        <p class="fleet-status">{fleetStatus(item.board)}</p>
      </section>
    {/each}
  </div>

  <section class="legend" aria-labelledby="legend-heading">
    <h2 id="legend-heading" class="visually-hidden">Key</h2>
    <ul class="plain-list legend-list">
      <li><span class="key ship"><Mark state="ship" /></span> Your ship</li>
      <li><span class="key miss"><Mark state="miss" /></span> Miss</li>
      <li><span class="key hit"><Mark state="hit" /></span> Hit</li>
      <li><span class="key sunk"><Mark state="sunk" /></span> Sunk</li>
    </ul>
  </section>
{/if}

{#if !user && game.status !== 'finished'}
  <p><a href={resolve('/login')}>Log in</a> to play.</p>
{/if}

<style>
  .status {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    margin-bottom: var(--space-6);
  }

  .status h2,
  .status p {
    margin: 0;
  }

  .status.finished {
    border-color: var(--color-accent);
  }

  .shot-result {
    color: var(--color-accent);
    font-weight: 700;
  }

  .boards {
    display: grid;
    gap: var(--space-6);
  }

  .board-panel h2 {
    font-size: var(--text-lg);
  }

  .board-panel.target h2 {
    color: var(--color-accent);
  }

  .fleet-status {
    margin: var(--space-2) 0 0;
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }

  .legend {
    margin-block: var(--space-6) var(--space-7);
  }

  .legend-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3) var(--space-5);
  }

  .legend-list li {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .key {
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    background-color: var(--color-surface-raised);
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius);
  }

  .key.ship {
    background-color: var(--color-neutral-700);
    border-color: var(--color-text-muted);
  }

  .key.miss {
    color: var(--color-text-muted);
  }

  .key.hit {
    color: var(--color-accent);
  }

  .key.sunk {
    background-color: var(--color-bg);
    border-color: var(--color-danger);
    color: var(--color-danger);
  }

  @media (min-width: 56rem) {
    .boards {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
