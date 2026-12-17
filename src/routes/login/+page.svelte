<script>
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import PageHead from '#lib/components/PageHead.svelte';
  import AuthForm from '#lib/components/auth/AuthForm.svelte';

  let { form } = $props();
</script>

<PageHead title="Log in" description="Log in to Wenjun Cai’s Arcade to play Battleship." path="login" />

<div class="container">
  <header class="page-intro">
    <p class="eyebrow">Player login</p>
    <h1>Log in</h1>
    <p class="lead">Log in to start a Battleship game or pick up one you are playing.</p>
  </header>

  <AuthForm {form} submitLabel="Log in" pendingLabel="Logging in…" passwordAutocomplete="current-password" />

  <p class="switch">New here? <a href="{resolve('/register')}{page.url.search}">Create an account</a>.</p>
</div>

<style>
  .switch {
    margin-block: var(--space-5) var(--space-7);
  }
</style>
