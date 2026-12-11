<script lang="ts">
  import { onMount } from 'svelte';
  import 'swagger-ui-dist/swagger-ui.css';

  let container: HTMLDivElement;

  onMount(async () => {
    // Import in the browser only, since Swagger UI needs the DOM
    const { default: SwaggerUIBundle } = await import(
      'swagger-ui-dist/swagger-ui-es-bundle.js'
    );

    SwaggerUIBundle({ domNode: container, url: '/openapi.json' });
  });
</script>

<div class="swagger" bind:this={container}></div>

<style>
  .swagger {
    background: white;
    min-height: 100vh;
  }
</style>
