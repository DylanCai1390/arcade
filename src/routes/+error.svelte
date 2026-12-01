<script>
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import PageHead from '#lib/components/PageHead.svelte';

  const notFound = $derived(page.status === 404);
</script>

<PageHead
  title={notFound ? 'Page not found' : 'Something went wrong'}
  description="This page could not be loaded."
/>

<div class="container">
  <header class="page-intro">
    <p class="eyebrow">Error {page.status}</p>
    <h1>{notFound ? 'Page not found' : 'Something went wrong'}</h1>
    <p class="lead">
      {notFound ? 'There is nothing at this address.' : page.error?.message}
    </p>
    <div class="button-row">
      <a class="button button--primary" href={resolve('/')}>Back to the arcade</a>
    </div>
  </header>
</div>
