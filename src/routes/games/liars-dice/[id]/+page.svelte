<script>
  import { onDestroy, onMount } from 'svelte';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import PageHead from '#lib/components/PageHead.svelte';

  let { data } = $props();

  let socket = null;
  let retryTimer = null;
  let leaving = false;
  let game = $state(null);
  let error = $state('');
  let connection = $state('');
  let quantity = $state(1);
  let face = $state(2);

  function nameOf(id) {
    return game.players.find((p) => p.id === id)?.name;
  }

  function send(type, payload) {
    error = '';
    socket.send(JSON.stringify({ type, payload }));
  }

  function retry() {
    if (leaving) return;
    connection = 'Lost the connection to the game server. Trying again…';
    retryTimer = setTimeout(connect, 3000);
  }

  async function connect() {
    connection = 'Connecting to the game server…';
    const response = await fetch(resolve('/ticket'), { method: 'POST' }).catch(() => null);
    if (response?.status === 401) {
      connection = '';
      error = 'Your login has expired. Log in again to keep playing.';
      return;
    }
    if (!response?.ok) {
      retry();
      return;
    }
    const { ticket } = await response.json();

    socket = new WebSocket(data.realtimeUrl);
    socket.onopen = () => {
      socket.send(JSON.stringify({ type: 'join', payload: { ticket, gameId: data.game.id } }));
    };
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'state') {
        game = message.payload;
        connection = '';
      } else {
        error = message.payload.message;
      }
    };
    socket.onclose = (event) => {
      socket = null;
      game = null;
      if (event.code === 4000) {
        connection = '';
        error = event.reason;
      } else {
        retry();
      }
    };
  }

  function bid(event) {
    event.preventDefault();
    send('bid', { quantity, face });
  }

  onMount(() => {
    if (data.game.status !== 'finished') connect();
  });

  onDestroy(() => {
    leaving = true;
    clearTimeout(retryTimer);
    socket?.close();
  });
</script>

<PageHead
  title="Liar’s Dice room {data.game.id}"
  description="A live game of Liar’s Dice in Wenjun Cai’s Arcade."
  path="games/liars-dice/{data.game.id}"
/>

<div class="container">
  <header class="page-intro">
    <p class="eyebrow">Level 4 · Liar’s Dice</p>
    <h1>Room {data.game.id}</h1>
  </header>

  {#if connection}
    <p class="notice" role="status">{connection}</p>
  {/if}

  {#if error}
    <p class="form-error" role="alert">{error}</p>
  {/if}

  {#if data.game.status === 'finished'}
    <p class="card">This game is over. {data.game.winner.name} won.</p>
    <h2>Players</h2>
    <ul>
      {#each data.game.players as player (player.id)}
        <li>{player.name}</li>
      {/each}
    </ul>
    <a class="button button--primary" href={resolve('/games/liars-dice')}>Start another room</a>
  {:else if game}
    <p class="card message" role="status">{game.message}</p>

    {#if game.status === 'waiting'}
      <p class="share">
        Send your friends the room code <strong>{data.game.id}</strong> or this link:
        <a href={page.url.href}>{page.url.href}</a>
      </p>
    {/if}

    <h2>Players</h2>
    <ul class="plain-list players">
      {#each game.players as player (player.id)}
        <li>
          <strong>{player.name}{player.id === game.you ? ' (you)' : ''}</strong>
          <span>{player.online ? 'Connected' : 'Disconnected'}</span>
          {#if game.status !== 'waiting'}
            <span>{player.diceLeft} {player.diceLeft === 1 ? 'die' : 'dice'}</span>
          {/if}
          {#if player.id === game.turn}<span>← their turn</span>{/if}
        </li>
      {/each}
    </ul>

    {#if game.dice.length > 0}
      <p>Your dice: <strong>{game.dice.join(' ')}</strong></p>
    {/if}

    {#if game.status === 'waiting'}
      <p>The game starts once 3 to 6 players are connected and someone presses start.</p>
      <button class="button button--primary" type="button" onclick={() => send('start')}>Start the game</button>
    {:else if game.status === 'playing'}
      <p>{game.bid ? `${game.bid.name} bids ${game.bid.quantity} × ${game.bid.face}` : 'No bid yet.'}</p>

      {#if game.turn === game.you}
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
        <p>Waiting for {nameOf(game.turn)}.</p>
      {/if}
    {:else}
      <h2>{game.winner} wins!</h2>
      <a class="button button--primary" href={resolve('/games/liars-dice')}>Start another room</a>
    {/if}

    {#if game.revealed.length > 0}
      <h2>Last challenge</h2>
      <ul class="plain-list">
        {#each game.revealed as player (player.id)}
          <li>{player.name}: {player.dice.join(' ')}</li>
        {/each}
      </ul>
    {/if}
  {/if}
</div>

<style>
  .message {
    font-weight: 700;
  }

  .share a {
    overflow-wrap: anywhere;
  }

  .players li {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  .bid-form {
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
