<script>
  import { onDestroy } from 'svelte';
  import PageHead from '#lib/components/PageHead.svelte';

  let socket = null;
  let name = $state('');
  let game = $state(null);
  let error = $state('');
  let quantity = $state(1);
  let face = $state(2);

  function send(type, payload) {
    error = '';
    socket.send(JSON.stringify({ type, payload }));
  }

  function join(event) {
    event.preventDefault();
    if (socket) {
      send('join', { name });
      return;
    }
    socket = new WebSocket('ws://localhost:3001');
    socket.onopen = () => send('join', { name });
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'state') {
        game = message.payload;
      } else {
        error = message.payload.message;
      }
    };
    socket.onclose = () => {
      socket = null;
      game = null;
      error = 'Lost the connection to the game server. Join again to get your seat back.';
    };
  }

  function bid(event) {
    event.preventDefault();
    send('bid', { quantity, face });
  }

  onDestroy(() => socket?.close());
</script>

<PageHead
  title="Liar’s Dice"
  description="Play Liar’s Dice live with friends in Wenjun Cai’s Arcade."
  path="games/liars-dice"
/>

<div class="container">
  <header class="page-intro">
    <p class="eyebrow">Level 4 · Liar’s Dice</p>
    <h1>Liar’s Dice</h1>
    <p class="lead">
      Everyone rolls five dice in secret. Raise the bid on how many of a face are on the table, or call
      the last player a liar. Ones are wild.
    </p>
  </header>

  {#if error}
    <p class="form-error" role="alert">{error}</p>
  {/if}

  {#if game === null}
    <form class="card" onsubmit={join}>
      <label>
        Your name
        <input bind:value={name} maxlength="20" required />
      </label>
      <button class="button button--primary" type="submit">Join the table</button>
    </form>
  {:else}
    <p class="card" role="status">{game.message}</p>

    <h2>Players</h2>
    <ul class="plain-list">
      {#each game.players as player (player.name)}
        <li>
          {player.name}{player.name === game.you ? ' (you)' : ''}{#if game.started}: {player.diceLeft} dice{/if}
          {player.name === game.turn ? '← turn' : ''}
        </li>
      {/each}
    </ul>

    {#if game.dice.length > 0}
      <p>Your dice: {game.dice.join(' ')}</p>
    {/if}

    {#if game.started}
      <p>{game.bid ? `${game.bid.name} bids ${game.bid.quantity} × ${game.bid.face}` : 'No bid yet.'}</p>

      {#if game.turn === game.you}
        <form onsubmit={bid}>
          <label>
            How many dice
            <input type="number" min="1" bind:value={quantity} required />
          </label>
          <label>
            Face
            <select bind:value={face}>
              {#each [2, 3, 4, 5, 6] as value (value)}
                <option {value}>{value}</option>
              {/each}
            </select>
          </label>
          <button class="button button--primary" type="submit">Bid</button>
          <button
            class="button button--secondary"
            type="button"
            disabled={!game.bid}
            onclick={() => send('challenge')}
          >
            Call liar
          </button>
        </form>
      {:else}
        <p>Waiting for {game.turn}.</p>
      {/if}
    {:else}
      <button class="button button--primary" type="button" onclick={() => send('start')}>Start the game</button>
    {/if}

    {#if game.revealed.length > 0}
      <h2>Last challenge</h2>
      <ul class="plain-list">
        {#each game.revealed as player (player.name)}
          <li>{player.name}: {player.dice.join(' ')}</li>
        {/each}
      </ul>
    {/if}
  {/if}
</div>

<style>
  form {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--space-3);
  }

  label {
    display: grid;
    gap: var(--space-2);
  }

  input,
  select {
    min-height: var(--tap-target);
    padding: var(--space-2);
    background-color: var(--color-bg);
    border: var(--border-width) solid var(--color-border);
    color: var(--color-text);
    font: inherit;
  }
</style>
