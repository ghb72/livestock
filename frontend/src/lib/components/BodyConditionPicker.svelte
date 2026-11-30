<script lang="ts">
	import { ChevronLeft, ChevronRight, X } from 'lucide-svelte';
	import {
		BCS_DEFAULT,
		BCS_MAX,
		BCS_MIN,
		BCS_SCORES,
		bcsDrawing,
		bcsDrawingStyle,
		bcsLabel,
		clampBcs
	} from '$lib/bodyCondition';

	/**
	 * Swipeable body-condition score picker: a strip of reference drawings with
	 * the current score centred and its neighbours peeking in at the edges.
	 * Swipe or use the arrows to move; a tap on an unassessed animal starts at
	 * the default score. Null means "not assessed" and is reachable through ×.
	 */
	interface Props {
		value: number | null;
		onchange: (value: number | null) => void;
		/** Animal name, for the accessible label. */
		name?: string;
	}

	let { value, onchange, name = '' }: Props = $props();

	/** Width of one drawing; the viewport shows it plus a peek of each neighbour. */
	const CELL = 60;
	const PEEK = 20;
	const VIEWPORT = CELL + PEEK * 2;
	/** Horizontal travel below this is a tap, not a swipe. */
	const SWIPE_PX = 18;

	let startX: number | null = null;
	let dragDx = $state(0);
	let dragging = $state(false);

	let shown = $derived(value ?? BCS_DEFAULT);
	let offset = $derived(PEEK - (shown - BCS_MIN) * CELL + dragDx);

	function setScore(next: number) {
		const clamped = clampBcs(next);
		if (clamped !== value) onchange(clamped);
	}

	function step(delta: number) {
		if (value == null) {
			onchange(BCS_DEFAULT);
			return;
		}
		setScore(value + delta);
	}

	function onPointerDown(event: PointerEvent) {
		startX = event.clientX;
		dragDx = 0;
		dragging = true;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function onPointerMove(event: PointerEvent) {
		if (startX === null) return;
		dragDx = event.clientX - startX;
	}

	function onPointerUp(event: PointerEvent) {
		if (startX === null) return;
		const dx = event.clientX - startX;
		startX = null;
		dragDx = 0;
		dragging = false;

		if (Math.abs(dx) < SWIPE_PX) {
			if (value == null) onchange(BCS_DEFAULT);
			return;
		}
		// Swiping left brings the next (fatter) drawing in, like any carousel.
		const steps = Math.max(1, Math.round(Math.abs(dx) / CELL));
		setScore(shown + (dx < 0 ? steps : -steps));
	}

	function onPointerCancel() {
		// The browser took the gesture over for a vertical scroll.
		startX = null;
		dragDx = 0;
		dragging = false;
	}

	function onKeydown(event: KeyboardEvent) {
		switch (event.key) {
			case 'ArrowRight':
			case 'ArrowUp':
				step(1);
				break;
			case 'ArrowLeft':
			case 'ArrowDown':
				step(-1);
				break;
			case 'Home':
				setScore(BCS_MIN);
				break;
			case 'End':
				setScore(BCS_MAX);
				break;
			case 'Delete':
			case 'Backspace':
				onchange(null);
				break;
			default:
				return;
		}
		event.preventDefault();
	}
</script>

<div class="flex shrink-0 flex-col items-center" style="width: {VIEWPORT}px">
	<div class="relative" style="width: {VIEWPORT}px">
		<div
			role="slider"
			tabindex="0"
			aria-label="Condición corporal{name ? ` de ${name}` : ''}"
			aria-valuemin={BCS_MIN}
			aria-valuemax={BCS_MAX}
			aria-valuenow={shown}
			aria-valuetext={bcsLabel(value)}
			onpointerdown={onPointerDown}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerCancel}
			onkeydown={onKeydown}
			class="relative cursor-grab overflow-hidden rounded-lg border bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400 {value ==
			null
				? 'border-dashed border-gray-300'
				: 'border-gray-200'}"
			style="width: {VIEWPORT}px; touch-action: pan-y"
		>
			<div class="bcs-fade">
				<div
					class="flex {dragging ? '' : 'transition-transform duration-200 ease-out'} {value == null
						? 'opacity-40 grayscale'
						: ''}"
					style="transform: translateX({offset}px)"
				>
					{#each BCS_SCORES as score (score)}
						{@const current = score === shown}
						<div
							class="shrink-0 transition-opacity"
							class:opacity-30={!current}
							class:opacity-60={current && bcsDrawing(score).approximate}
							style={bcsDrawingStyle(score, CELL)}
						></div>
					{/each}
				</div>
			</div>

			{#if value == null}
				<span
					class="pointer-events-none absolute inset-0 flex items-center justify-center"
				>
					<span
						class="rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200"
					>
						Evaluar
					</span>
				</span>
			{/if}
		</div>

		<button
			type="button"
			onclick={() => step(-1)}
			disabled={value != null && value <= BCS_MIN}
			class="absolute inset-y-0 left-0 flex w-5 items-center justify-center text-green-600 disabled:text-gray-300"
			aria-label="Más flaca"
		>
			<ChevronLeft size={18} strokeWidth={2.5} />
		</button>
		<button
			type="button"
			onclick={() => step(1)}
			disabled={value != null && value >= BCS_MAX}
			class="absolute inset-y-0 right-0 flex w-5 items-center justify-center text-green-600 disabled:text-gray-300"
			aria-label="Más gorda"
		>
			<ChevronRight size={18} strokeWidth={2.5} />
		</button>
	</div>

	<div class="mt-0.5 flex h-5 w-full items-center justify-center gap-0.5">
		<span
			class="truncate text-[10px] leading-none {value == null
				? 'text-gray-400'
				: 'font-semibold text-gray-700'}"
		>
			{value == null ? 'CC —' : bcsLabel(value)}
		</span>
		{#if value != null}
			<button
				type="button"
				onclick={() => onchange(null)}
				class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
				aria-label="Quitar condición corporal"
			>
				<X size={12} />
			</button>
		{/if}
	</div>
</div>

<style>
	/* Fade the neighbouring drawings out towards the edges. */
	.bcs-fade {
		mask-image: linear-gradient(to right, transparent, #000 22%, #000 78%, transparent);
	}
</style>
