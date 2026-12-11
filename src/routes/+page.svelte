<script lang="ts">
    import { enhance } from '$app/forms';
    import type { PageData, ActionData } from './$types';
	import ShowCard from '$lib/components/ShowCard.svelte';
    import banner from '$lib/banner.svg'

    export let data: PageData;
    export let form: ActionData;

    // show dates stored as midnight UTC, so read and format them in UTC
    const toDateValue = (date: Date) => date.toISOString().slice(0, 10).replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$2-$3-$1'); // 06-13-2024
    const toDateLabel = (date: Date) =>
        date.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' }); // Jun 13, 2024
</script>

<main class="min-h-screen">
<div class="py-4 gradient-background">
    <img src={banner} class="w-full" alt="Eras Tour API"/>
</div>

<section class="px-8 md:px-12 py-8 font-body">
    <div class="pb-4 flex justify-end">
        <a href="/docs"><button class="cute border-[#f498b5] cursor-pointer">Docs</button></a>
    </div>
    <div class="pb-12 w-full md:w-xl mx-auto text-center">
        <h1 class="pb-4 font-body-bold text-4xl">Eras Tour API</h1>
        <p>A comprehensive database of all the shows, locations, surprise songs, special guests, and opening acts of Taylor Swift's The Eras Tour. Check out the docs for a complete list of endpoints.</p>
    </div>
    
    <div class="md:flex md:justify-evenly">
        <div class="p-4 text-center">
            <p class="pb-2 text-lg">Search for shows by date</p>
            <form
                method="POST"
                action="?/searchByDate"
                class="flex flex-col gap-2"
                use:enhance={() => {
                    return async ({update}) => {
                        await update({reset: false})
                    }
                }}
            >
                <select name="date" class="cute border-[#f3ca1a]">
                {#each data.dates as date}
                    <option value={toDateValue(date)}>{toDateLabel(date)}</option>
                {/each}
                </select>
                <button type="submit" class="cute border-[#71c2ec] cursor-pointer">Search</button>
            </form>
        </div>
        <div class="p-4 text-center">
            <p class="pb-2 text-lg">Search for shows by surprise song</p>
            <form
                method="POST"
                action="?/searchBySurpriseSong"
                class="flex flex-col gap-2"
                use:enhance={() => {
                    return async ({update}) => {
                        await update({reset: false})
                    }
                }}
            >
                <select name="song" class="cute border-[#ff5757]">
                {#each data.surpriseSongList as song}
                    <option value={song.title}>{song.title}</option>
                {/each}
                </select>
                <button type="submit" class="cute border-[#986eff] cursor-pointer">Search</button>
            </form>
        </div>
    </div>

    {#if form?.show}
        <ShowCard show={form.show} />
    {/if}
    {#if form?.shows}
        {#each form.shows as show}
            <ShowCard show={show} />
        {/each}
    {/if}
</section>
</main>

<style>
    .cute {
        padding: 0.5rem 1rem;
        border-radius: 9999px;
        box-shadow:
            0 1px 3px 0 rgb(0 0 0 / 0.1),
            0 1px 2px -1px rgb(0 0 0 / 0.1);
        border-width: 1px;
    }
    .gradient-background {
        background: #F498B5;
        background: radial-gradient(circle, rgba(244, 152, 181, 1) 0%, rgba(243, 202, 26, 1) 100%);
    }
</style>
