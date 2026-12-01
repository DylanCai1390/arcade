<script>
  import { enhance } from '$app/forms';

  let { form, submitLabel, pendingLabel, passwordAutocomplete } = $props();

  let pending = $state(false);
</script>

<form
  method="POST"
  class="auth-form card"
  use:enhance={() => {
    pending = true;
    return async ({ update }) => {
      await update();
      pending = false;
    };
  }}
>
  {#if form?.error}
    <p class="form-error" role="alert">{form.error}</p>
  {/if}

  <div class="field">
    <label for="email">Email</label>
    <input id="email" name="email" type="email" autocomplete="email" required value={form?.email ?? ''} />
  </div>

  <div class="field">
    <label for="password">Password</label>
    <input
      id="password"
      name="password"
      type="password"
      autocomplete={passwordAutocomplete}
      minlength="8"
      maxlength="72"
      required
      aria-describedby="password-hint"
    />
    <p id="password-hint" class="hint">At least 8 characters.</p>
  </div>

  <button class="button button--primary" type="submit" disabled={pending}>
    {pending ? pendingLabel : submitLabel}
  </button>
</form>

<style>
  .auth-form {
    display: grid;
    gap: var(--space-5);
    max-width: 26rem;
  }

  .field {
    display: grid;
    gap: var(--space-2);
  }

  label {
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
  }

  input:focus-visible {
    border-color: var(--color-accent);
    outline-offset: 2px;
  }

  .hint {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }

  .form-error {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border: var(--border-width) solid var(--color-danger);
    border-radius: var(--radius);
  }

  button:disabled {
    cursor: progress;
    opacity: 0.8;
  }
</style>
