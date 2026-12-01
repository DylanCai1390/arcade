<script>
  let { state } = $props();
</script>

<svg class="mark" viewBox="0 0 16 16" aria-hidden="true">
  {#if state === 'miss'}
    <circle cx="8" cy="8" r="3" />
  {:else if state === 'ship'}
    <rect class="block" x="2" y="4" width="12" height="8" />
  {:else}
    <path d="M3 3 13 13M13 3 3 13" />
    {#if state === 'sunk'}
      <rect x="1" y="1" width="14" height="14" />
    {/if}
  {/if}
</svg>

<style>
  .mark {
    width: 70%;
    height: 70%;
  }

  circle,
  .block {
    fill: currentColor;
    stroke: none;
  }

  path,
  rect {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
  }

  rect:not(.block) {
    stroke-width: 1.5;
  }
</style>
