<script lang="ts">
    import { enhance } from '$app/forms';
    import type { PageData, ActionData } from './$types';
	import ShowCard from '$lib/components/ShowCard.svelte';

    export let data: PageData;
    export let form: ActionData;

    // show dates stored as midnight UTC, so read and format them in UTC
    const toDateValue = (date: Date) => date.toISOString().slice(0, 10).replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$2-$3-$1'); // 06-13-2024
    const toDateLabel = (date: Date) =>
        date.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' }); // Jun 13, 2024
</script>

<div>
<div class="p-4 text-center">
    <h1>Eras Tour API</h1>
    <p>A comprehensive database of all the shows, locations, surprise songs, special guests, and opening acts of Taylor Swift's The Eras Tour.</p>
</div>

<div class="flex justify-between">
    <div>
    <p>Search for shows by date</p>
    <form method="POST" action="?/searchByDate" use:enhance>
        <select name="date">
        {#each data.dates as date}
            <option value={toDateValue(date)}>{toDateLabel(date)}</option>
        {/each}
        </select>
        <button type="submit">Search</button>
        </form>
    </div>
    <div>
    <p>Search for shows by surprise song</p>
    <form method="POST" action="?/searchBySurpriseSong" use:enhance>
        <select name="song">
        {#each data.surpriseSongList as song}
            <option value={song.id}>{song.title}</option>
        {/each}
        </select>
        <button type="submit">Search</button>
        </form>
    </div>
    <div>
    <p>Search for shows by country</p>
    <form method="POST" action="?/searchByCountry" use:enhance>
        <select name="country">
        {#each data.countries as c}
            <option value={c}>{c}</option>
        {/each}
        </select>
        <button type="submit">Search</button>
        </form>
    </div>

</div>

<!-- {#if form?.error} -->
<!--     <p class="text-red-600">{form.error}</p> -->
<!-- {/if} -->

{#if form?.show}
    <ShowCard show={form.show} />
{/if}
{#if form?.shows}
    {#each form.shows as show}
        <ShowCard show={show} />
    {/each}
{/if}

</div>
