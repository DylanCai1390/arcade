<script>
  import '../app.css';
  import { navigating } from '$app/state';
  import SiteHeader from '#lib/components/SiteHeader.svelte';
  import SiteFooter from '#lib/components/SiteFooter.svelte';

  let { children } = $props();
</script>

<a class="skip-link" href="#main">Skip to main content</a>
<div class="page-loading" role="status">
  {#if navigating.to}
    <span class="loading-bar" aria-hidden="true"></span>
    <span class="visually-hidden">Loading page</span>
  {/if}
</div>
<SiteHeader />
<main id="main">
  {@render children()}
</main>
<SiteFooter />

<style>
  .page-loading {
    position: fixed;
    top: 0;
    right: 0;
    left: 0;
    z-index: 40;
    height: 0;
  }

  .loading-bar {
    display: block;
    width: 40%;
    height: 4px;
    background-color: var(--color-accent);
    animation: loading 1s var(--ease-out) infinite;
  }

  @keyframes loading {
    from {
      transform: translateX(-100%);
    }

    to {
      transform: translateX(250%);
    }
  }
</style>
