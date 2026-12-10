<script lang="ts">
    import type { ShowInfo } from '$lib/server/queries';

    export let show: ShowInfo;

    // show.date is midnight UTC (a Date, or an ISO string when it came through the JSON API),
    // so format it in UTC to avoid showing the previous day in US timezones. e.g. "6/13/2024"
    $: dateLabel = show.date
        ? new Date(show.date).toLocaleDateString('en-US', { timeZone: 'UTC' })
        : '';
</script>

<div class="p-4">
    <h2>{show.city}{show.state ? `, ${show.state}` : ''}, {show.country} - {dateLabel}</h2>
    {#if show.tourLeg}<p>Tour leg: {show.tourLeg}</p>{/if}
    {#if show.preOpeningActs.length}<p>Pre-opening acts: {show.preOpeningActs.join(', ')}</p>{/if}
    {#if show.openingActs.length}<p>Opening acts: {show.openingActs.join(', ')}</p>{/if}
    {#if show.specialGuests.length}<p>Special guests: {show.specialGuests.join(', ')}</p>{/if}
    {#if show.surpriseSongs.length}
        <p>Surprise songs:</p>
        <ul>
        {#each show.surpriseSongs as ss}
            <li>
                {ss.songs.join(' / ')}
                {#if ss.instrument}({ss.instrument}){/if}
                {#if ss.artist}with {ss.artist}{/if}
            </li>
        {/each}
        </ul>
    {/if}
    {#if show.announcement}<p>Announcement: {show.announcement}</p>{/if}
</div>
