<script>
  import { resolve } from '$app/paths';
  import PageHead from '#lib/components/PageHead.svelte';

  let { data, form } = $props();
</script>

<PageHead
  title="Liar’s Dice"
  description="Start or join a live game of Liar’s Dice in Wenjun Cai’s Arcade."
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

  {#if form?.error}
    <p class="form-error" role="alert">{form.error}</p>
  {/if}

  {#if data.user}
    <div class="rooms">
      <section class="card" aria-labelledby="create-heading">
        <h2 id="create-heading">Start a room</h2>
        <p>You will get a room code and a link to send to your friends.</p>
        <form method="POST" action="?/create">
          <button class="button button--primary" type="submit">Start a room</button>
        </form>
      </section>

      <section class="card" aria-labelledby="join-heading">
        <h2 id="join-heading">Join a room</h2>
        <form method="POST" action="?/join" class="join-form">
          <label>
            Room code
            <input name="code" value={form?.code ?? ''} maxlength="6" autocomplete="off" required />
          </label>
          <button class="button button--secondary" type="submit">Join</button>
        </form>
      </section>
    </div>
  {:else}
    <div class="button-row">
      <a class="button button--primary" href="{resolve('/login')}?next=/games/liars-dice">Log in to play</a>
      <a class="button button--secondary" href="{resolve('/register')}?next=/games/liars-dice">Create an account</a>
    </div>
  {/if}

  <section class="section" aria-labelledby="rules-heading">
    <h2 id="rules-heading">Rules</h2>
    <ul>
      <li>A game needs 3 to 6 players. Each player starts with 5 dice.</li>
      <li>A bid says how many dice on the whole table show a face from 2 to 6. Ones count as every face.</li>
      <li>Each bid must have more dice, or the same number of dice with a higher face.</li>
      <li>Instead of bidding, you can call the last player a liar. Everyone’s dice are shown, and whoever was wrong loses a die.</li>
      <li>A player who disconnects has 60 seconds to come back before they are out.</li>
      <li>The last player with dice wins.</li>
    </ul>
  </section>
</div>

<style>
  .rooms {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
    gap: var(--space-5);
  }

  .rooms h2 {
    margin-top: 0;
  }

  .join-form {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--space-3);
  }

  label {
    display: grid;
    gap: var(--space-2);
    font-weight: 700;
  }

  input {
    min-height: var(--tap-target);
    padding: var(--space-2) var(--space-3);
    background-color: var(--color-bg);
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text);
    font: inherit;
    text-transform: uppercase;
  }
</style>
