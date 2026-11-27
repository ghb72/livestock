<script lang="ts">
	import ZoomablePhoto from '$lib/components/ZoomablePhoto.svelte';

	/**
	 * Round animal thumbnail for list rows. With a photo it opens the shared
	 * lightbox (and stops the click from reaching the row); without one it shows
	 * the animal's initial so rows keep the same alignment.
	 */
	interface Props {
		src?: string;
		name: string;
		/** Tailwind size classes, e.g. `h-9 w-9`. */
		sizeClass?: string;
		ringClass?: string;
		fallbackClass?: string;
	}

	let {
		src = '',
		name,
		sizeClass = 'h-9 w-9',
		ringClass = 'ring-gray-200',
		fallbackClass = 'bg-gray-100 text-gray-600'
	}: Props = $props();
</script>

{#if src}
	<ZoomablePhoto
		{src}
		alt={name}
		triggerClass="inline-block shrink-0 rounded-full"
		imgClass="{sizeClass} rounded-full object-cover ring-2 {ringClass}"
	/>
{:else}
	<span
		class="flex {sizeClass} shrink-0 items-center justify-center rounded-full text-sm font-bold {fallbackClass}"
		aria-hidden="true"
	>
		{name.charAt(0).toUpperCase() || '?'}
	</span>
{/if}
