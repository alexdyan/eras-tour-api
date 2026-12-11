<script lang="ts">
    import type { ShowInfo } from '$lib/server/queries';
    import { erasColors } from '$lib';

    export let show: ShowInfo;

    // show.date is midnight UTC (a Date, or an ISO string when it came through the JSON API),
    // so format it in UTC to avoid showing the previous day in US timezones. e.g. "6/13/2024"
    $: dateLabel = show.date
        ? new Date(show.date).toLocaleDateString('en-US', { timeZone: 'UTC' })
        : '';
    const randomIndex = Math.floor(Math.random() * erasColors.length)
    const borderColor = erasColors[randomIndex];
</script>

<div class="mt-12 p-4 w-full md:w-xl mx-auto text-center rounded-3xl shadow border randomBorder" style:--border-color={borderColor}>
    <h2 class="text-xl font-body-bold">{show.city}{show.state ? `, ${show.state}` : ''}, {show.country} - {dateLabel}</h2>
    {#if show.tourLeg}<p>Tour leg: {show.tourLeg}</p>{/if}
    {#if show.preOpeningActs.length}<p>Pre-opening acts: {show.preOpeningActs.join(', ')}</p>{/if}
    {#if show.openingActs.length}<p>Opening acts: {show.openingActs.join(', ')}</p>{/if}
    {#if show.specialGuests.length}<p>Special guests: {show.specialGuests.join(', ')}</p>{/if}
    {#if show.announcement}<p>Announcement: {show.announcement}</p>{/if}
    {#if show.surpriseSongs.length}
        <p>Surprise songs:</p>
        {#each show.surpriseSongs as ss}
            <p>
                {#if ss.instrument === "guitar"}🎸
                {:else if ss.instrument === "piano"}🎹
                {:else}🎸+🎹
                {/if}
                {ss.songs.join(' / ')}
                {#if ss.artist} with {ss.artist}{/if}
            </p>
        {/each}
    {/if}
</div>

<style>
    .randomBorder {
        border-color: var(--border-color);
    }
</style>
