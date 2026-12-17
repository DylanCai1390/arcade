<script>
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import PageHead from '#lib/components/PageHead.svelte';
  import AuthForm from '#lib/components/auth/AuthForm.svelte';

  let { form } = $props();
</script>

<PageHead
  title="Create an account"
  description="Create an account in Wenjun Cai’s Arcade to play Battleship."
  path="register"
/>

<div class="container">
  <header class="page-intro">
    <p class="eyebrow">New player</p>
    <h1>Create an account</h1>
    <p class="lead">You only need an email and a password. You will be logged in right away.</p>
  </header>

  <AuthForm
    {form}
    submitLabel="Create account"
    pendingLabel="Creating your account…"
    passwordAutocomplete="new-password"
  />

  <p class="switch">Already have an account? <a href="{resolve('/login')}{page.url.search}">Log in</a>.</p>
</div>

<style>
  .switch {
    margin-block: var(--space-5) var(--space-7);
  }
</style>
