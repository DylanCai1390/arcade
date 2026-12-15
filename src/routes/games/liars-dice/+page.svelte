<script>
  import { onDestroy } from 'svelte';
  import PageHead from '#lib/components/PageHead.svelte';

  let { data } = $props();

  let socket = null;
  let name = $state('');
  let game = $state(null);
  let error = $state('');
  let connecting = $state(false);
  let quantity = $state(1);
  let face = $state(2);

  const myTurn = $derived(game !== null && game.started && game.turn === game.you);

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
    connecting = true;
    socket = new WebSocket(data.realtimeUrl);
    socket.onopen = () => send('join', { name });
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'state') {
        game = message.payload;
      } else {
        error = message.payload.message;
      }
      connecting = false;
    };
    socket.onclose = () => {
      socket = null;
      game = null;
      connecting = false;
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
    <form class="card join-form" onsubmit={join}>
      <label for="name">Your name</label>
      <input id="name" bind:value={name} maxlength="20" required />
      <button class="button button--primary" type="submit" disabled={connecting}>
        {connecting ? 'Connecting…' : 'Join the table'}
      </button>
    </form>
  {:else}
    <p class="message card" role="status">{game.message}</p>

    <section class="section" aria-labelledby="players-heading">
      <h2 id="players-heading">Players</h2>
      <ul class="plain-list players">
        {#each game.players as player (player.name)}
          <li class:turn={player.name === game.turn}>
            <strong>{player.name}{player.name === game.you ? ' (you)' : ''}</strong>
            <span>{player.online ? 'Online' : 'Offline'}</span>
            {#if game.started}
              <span>{player.diceLeft} {player.diceLeft === 1 ? 'die' : 'dice'}</span>
            {/if}
            {#if player.name === game.turn}<span>Their turn</span>{/if}
          </li>
        {/each}
      </ul>
    </section>

    {#if game.dice.length > 0}
      <section class="section" aria-labelledby="dice-heading">
        <h2 id="dice-heading">Your dice</h2>
        <ul class="plain-list dice">
          {#each game.dice as die, index (index)}
            <li>{die}</li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if game.started}
      <section class="section" aria-labelledby="bid-heading">
        <h2 id="bid-heading">Current bid</h2>
        <p>{game.bid ? `${game.bid.name} bids ${game.bid.quantity} × ${game.bid.face}` : 'No bid yet.'}</p>

        {#if myTurn}
          <form class="bid-form" onsubmit={bid}>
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
      </section>
    {:else}
      <section class="section">
        {#if game.winner}
          <h2>{game.winner} wins!</h2>
        {/if}
        <button class="button button--primary" type="button" onclick={() => send('start')}>
          {game.winner ? 'Play again' : 'Start the game'}
        </button>
      </section>
    {/if}

    {#if game.revealed.length > 0}
      <section class="section" aria-labelledby="revealed-heading">
        <h2 id="revealed-heading">Last challenge</h2>
        <ul class="plain-list">
          {#each game.revealed as player (player.name)}
            <li>{player.name}: {player.dice.join(', ')}</li>
          {/each}
        </ul>
      </section>
    {/if}
  {/if}
</div>

<style>
  .join-form,
  .bid-form {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--space-3);
  }

  .join-form {
    max-width: 26rem;
    flex-direction: column;
    align-items: stretch;
  }

  label {
    display: grid;
    gap: var(--space-2);
    font-weight: 700;
  }

  input,
  select {
    min-height: var(--tap-target);
    padding: var(--space-2) var(--space-3);
    background-color: var(--color-bg);
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text);
    font: inherit;
  }

  .bid-form input {
    width: 6rem;
  }

  .message {
    font-weight: 700;
  }

  .players li {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    padding: var(--space-2) 0;
  }

  .players li.turn strong {
    color: var(--color-accent);
  }

  .dice {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .dice li {
    display: grid;
    place-items: center;
    width: var(--tap-target);
    height: var(--tap-target);
    background-color: var(--color-paper);
    border-radius: var(--radius);
    color: var(--color-text-inverse);
    font-family: var(--font-display);
    font-size: var(--text-lg);
  }
</style>
