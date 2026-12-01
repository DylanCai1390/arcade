<script>
  import { resolve } from '$app/paths';
  import PageHead from '#lib/components/PageHead.svelte';
  import GameRoom from '#lib/components/battleship/GameRoom.svelte';

  let { data, form } = $props();
</script>

<PageHead title="Battleship game" description="A game of Battleship in Wenjun Cai’s Arcade." />

<div class="container">
  <header class="page-intro">
    <p class="eyebrow">Level 3 · Battleship</p>
    <h1>Battleship</h1>
    <p><a href={resolve('/games/battleship')}>Back to all games</a></p>
  </header>

  {#await data.game}
    <p class="notice" role="status">Loading the game…</p>
  {:then result}
    {#if result.ok}
      <GameRoom game={form?.game ?? result.data.game} {form} user={data.user} />
    {:else}
      <div class="notice notice--error" role="alert">
        <p>{result.data.error ?? 'This game could not be loaded.'}</p>
        {#if result.status === 401}
          <a class="button button--primary" href={resolve('/login')}>Log in</a>
        {:else}
          <a class="button button--secondary" href={resolve('/games/battleship')}>See all games</a>
        {/if}
      </div>
    {/if}
  {/await}
</div>
