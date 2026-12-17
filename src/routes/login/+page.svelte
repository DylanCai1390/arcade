<script>
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import PageHead from '#lib/components/PageHead.svelte';
  import AuthForm from '#lib/components/auth/AuthForm.svelte';

  let { form } = $props();
</script>

<PageHead title="Log in" description="Log in to Wenjun Cai’s Arcade to play Battleship and Liar’s Dice." path="login" />

<div class="container">
  <header class="page-intro">
    <p class="eyebrow">Player login</p>
    <h1>Log in</h1>
    <p class="lead">Log in to play Battleship or Liar’s Dice, or pick up a game you are playing.</p>
  </header>

  <AuthForm {form} submitLabel="Log in" pendingLabel="Logging in…" passwordAutocomplete="current-password" />

  <p class="github">
    <a class="button button--secondary" href={resolve('/auth/github')} data-sveltekit-reload>Log in with GitHub</a>
  </p>

  <p class="switch">New here? <a href="{resolve('/register')}{page.url.search}">Create an account</a>.</p>
</div>

<style>
  .github {
    margin-top: var(--space-5);
  }

  .switch {
    margin-block: var(--space-5) var(--space-7);
  }
</style>
