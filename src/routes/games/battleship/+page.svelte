<script>
  import { enhance } from '$app/forms';
  import { resolve } from '$app/paths';
  import PageHead from '#lib/components/PageHead.svelte';
  import { opponentOf, statusLabel } from '#lib/battleship.js';

  let { data, form } = $props();

  let creating = $state(false);
  let joining = $state('');
</script>

<PageHead
  title="Battleship"
  description="Start or join a two-player game of Battleship in Wenjun Cai’s Arcade."
  path="games/battleship"
/>

<div class="container">
  <header class="page-intro">
    <p class="eyebrow">Level 3 · Battleship</p>
    <h1>Battleship</h1>
    <p class="lead">
      Two players, two 10×10 boards, and five hidden ships each. Take turns firing until one fleet is
      gone.
    </p>

    {#if data.user}
      <form
        method="POST"
        action="?/create"
        use:enhance={() => {
          creating = true;
          return async ({ update }) => {
            await update();
            creating = false;
          };
        }}
      >
        <button class="button button--primary" type="submit" disabled={creating}>
          {creating ? 'Setting up the boards…' : 'Start a new game'}
        </button>
      </form>
    {:else}
      <div class="button-row">
        <a class="button button--primary" href={resolve('/login')}>Log in to play</a>
        <a class="button button--secondary" href={resolve('/register')}>Create an account</a>
      </div>
    {/if}

    {#if form?.error}
      <p class="form-error" role="alert">{form.error}</p>
    {/if}
  </header>

  {#await data.games}
    <p class="notice" role="status">Loading games…</p>
  {:then result}
    {#if !result.ok}
      <div class="notice notice--error" role="alert">
        <p>{result.data.error ?? 'The games could not be loaded.'}</p>
        <a class="button button--secondary" href={resolve('/games/battleship')} data-sveltekit-reload>
          Try again
        </a>
      </div>
    {:else}
      {#if data.user}
        <section class="section" aria-labelledby="mine-heading">
          <h2 id="mine-heading">Your games</h2>
          {#if result.data.mine.length === 0}
            <p class="notice">You are not in any games yet. Start one, or join an open game below.</p>
          {:else}
            <ul class="plain-list game-list">
              {#each result.data.mine as game (game.id)}
                <li class="game-row card">
                  <div>
                    <p class="row-title">vs {opponentOf(game)?.name ?? 'no one yet'}</p>
                    <p class="row-status" class:your-turn={statusLabel(game) === 'Your turn'}>
                      {statusLabel(game)}
                    </p>
                  </div>
                  <a class="button button--secondary" href={resolve('/games/battleship/[id]', { id: game.id })}>
                    Open <span class="visually-hidden">game against {opponentOf(game)?.name ?? 'no one yet'}</span>
                  </a>
                </li>
              {/each}
            </ul>
          {/if}
        </section>
      {/if}

      <section class="section" aria-labelledby="open-heading">
        <h2 id="open-heading">Open games</h2>
        {#if result.data.open.length === 0}
          <p class="notice">No one is waiting for an opponent right now. Start a game and send the link to a friend.</p>
        {:else}
          <ul class="plain-list game-list">
            {#each result.data.open as game (game.id)}
              <li class="game-row card">
                <div>
                  <p class="row-title">{game.players[0].name}</p>
                  <p class="row-status">Waiting for an opponent</p>
                </div>
                {#if data.user}
                  <form
                    method="POST"
                    action="{resolve('/games/battleship/[id]', { id: game.id })}?/join"
                    use:enhance={() => {
                      joining = game.id;
                      return async ({ update }) => {
                        await update();
                        joining = '';
                      };
                    }}
                  >
                    <button class="button button--primary" type="submit" disabled={joining === game.id}>
                      {joining === game.id ? 'Joining…' : 'Join'}
                      <span class="visually-hidden">{game.players[0].name}’s game</span>
                    </button>
                  </form>
                {:else}
                  <a class="button button--secondary" href={resolve('/login')}>Log in to join</a>
                {/if}
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/if}
  {/await}
</div>

<style>
  .page-intro form,
  .page-intro .button-row {
    margin-top: var(--space-5);
  }

  .form-error {
    margin-top: var(--space-4);
  }

  .game-list {
    display: grid;
    gap: var(--space-3);
  }

  .game-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-4);
  }

  .game-row p {
    margin: 0;
  }

  .row-title {
    font-weight: 700;
  }

  .row-status {
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }

  .row-status.your-turn {
    color: var(--color-accent);
  }

  .game-row form {
    margin: 0;
  }
</style>
