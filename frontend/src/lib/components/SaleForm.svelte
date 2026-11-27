<script lang="ts">
	import { goBack, replaceWith } from '$lib/navigation.svelte';
	import { page } from '$app/state';
	import { Save } from 'lucide-svelte';
	import FormField from '$lib/components/FormField.svelte';
	import SelectField from '$lib/components/SelectField.svelte';
	import { db } from '$lib/db';
	import { todayLocalDate } from '$lib/date';
	import { toAnimalOptions, withSelected } from '$lib/animalOptions';
	import { createSale, getSale, updateAnimal, updateSale } from '$lib/store';
	import type { Animal, MotivoVenta, Sale } from '$lib/types';

	const MOTIVOS: MotivoVenta[] = [
		'Por peso (destete)',
		'Por edad',
		'Por productividad',
		'Otro'
	];

	interface Props {
		/** Show or edit this sale; omitted for a new one. */
		saleId?: string;
		/** Detail view: same layout, every field locked and no save button. */
		readonly?: boolean;
	}

	let { saleId, readonly = false }: Props = $props();

	const preselected = page.url.searchParams.get('animal') ?? '';

	let saving = $state(false);
	let loaded = $state(false);
	let notFound = $state(false);
	let allAnimals = $state<Animal[]>([]);
	/** The sale as stored, so a change of animal can undo the old one's sale. */
	let original = $state<Sale | null>(null);

	let form = $state({
		animal_id: preselected,
		fecha_venta: todayLocalDate(),
		motivo_venta: '' as string,
		peso: '',
		precio_total: '',
		comprador: '',
		notas: ''
	});

	// Only live animals can be sold, but the animal of an existing sale is already
	// "Vendido(a)" — `withSelected` keeps it in the list so editing does not drop it.
	let animalOptions = $derived(
		withSelected(
			toAnimalOptions(allAnimals.filter((a) => a.estado === 'Vivo(a)')),
			allAnimals,
			form.animal_id
		)
	);

	let precioKg = $derived(
		form.peso && form.precio_total
			? (Number(form.precio_total) / Number(form.peso)).toFixed(2)
			: ''
	);

	$effect(() => {
		void saleId;
		loadData();
	});

	async function loadData() {
		loaded = false;
		notFound = false;
		allAnimals = await db.animals.where('deleted').equals(0).toArray();

		if (saleId) {
			const sale = await getSale(saleId);
			if (!sale) {
				notFound = true;
			} else {
				original = sale;
				form = {
					animal_id: sale.animal_id,
					fecha_venta: sale.fecha_venta,
					motivo_venta: sale.motivo_venta,
					peso: sale.peso != null ? String(sale.peso) : '',
					precio_total: sale.precio_total != null ? String(sale.precio_total) : '',
					comprador: sale.comprador ?? '',
					notas: sale.notas ?? ''
				};
			}
		}

		loaded = true;
	}

	/**
	 * When an edit moves the sale to another animal, the previous one was marked
	 * sold only because of this record. Put it back to "Vivo(a)" unless another
	 * sale still covers it or its estado was changed by hand since.
	 */
	async function releasePreviousAnimal(previousId: string) {
		const previous = allAnimals.find((a) => a.animal_id === previousId);
		if (!previous || previous.estado !== 'Vendido(a)') return;

		const otherSales = await db.sales
			.where('animal_id')
			.equals(previousId)
			.filter((s) => s.deleted === 0 && s.venta_id !== saleId)
			.count();
		if (otherSales === 0) {
			await updateAnimal(previousId, { estado: 'Vivo(a)' });
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (saving || readonly) return;
		saving = true;
		try {
			const animalId = form.animal_id;
			const payload = {
				animal_id: animalId,
				fecha_venta: form.fecha_venta,
				motivo_venta: form.motivo_venta as MotivoVenta,
				peso: form.peso ? Number(form.peso) : null,
				precio_total: form.precio_total ? Number(form.precio_total) : null,
				precio_kg: precioKg ? Number(precioKg) : null,
				comprador: form.comprador,
				notas: form.notas
			};

			if (saleId && original) {
				await updateSale(saleId, payload);
				if (original.animal_id !== animalId) {
					await updateAnimal(animalId, { estado: 'Vendido(a)' });
					await releasePreviousAnimal(original.animal_id);
				}
				goBack(`/ventas/${saleId}`);
				return;
			}

			await createSale(payload);
			await updateAnimal(animalId, { estado: 'Vendido(a)' });
			replaceWith('/ventas');
		} finally {
			saving = false;
		}
	}
</script>

{#if notFound}
	<p class="rounded-xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
		No se encontró esta venta. Puede que se haya eliminado.
	</p>
{:else if loaded}
	<form onsubmit={handleSubmit} class="space-y-4">
		<div class="space-y-1">
			<SelectField
				label="Animal"
				name="animal_id"
				value={form.animal_id}
				onchange={(v) => (form.animal_id = v)}
				options={animalOptions}
				required
				disabled={readonly}
			/>
			{#if saleId && form.animal_id}
				<a
					href="/ganado/{form.animal_id}"
					class="inline-block text-sm font-medium text-amber-700 underline decoration-amber-300 underline-offset-2"
				>
					Ver ficha del animal
				</a>
			{/if}
		</div>
		<FormField
			label="Fecha de venta"
			name="fecha_venta"
			type="date"
			value={form.fecha_venta}
			onchange={(v) => (form.fecha_venta = v)}
			required
			disabled={readonly}
		/>
		<SelectField
			label="Motivo de venta"
			name="motivo_venta"
			value={form.motivo_venta}
			onchange={(v) => (form.motivo_venta = v)}
			options={MOTIVOS}
			required
			disabled={readonly}
		/>
		<div class="grid grid-cols-2 gap-3">
			<FormField
				label="Peso (kg)"
				name="peso"
				type="number"
				value={form.peso}
				onchange={(v) => (form.peso = v)}
				placeholder="Ej: 450"
				disabled={readonly}
			/>
			<FormField
				label="Precio total ($)"
				name="precio_total"
				type="number"
				value={form.precio_total}
				onchange={(v) => (form.precio_total = v)}
				placeholder="Ej: 25000"
				disabled={readonly}
			/>
		</div>

		{#if precioKg}
			<div class="rounded-lg bg-amber-50 px-4 py-3">
				<span class="text-sm text-amber-700">
					Precio por kg: <strong>${precioKg} / kg</strong>
				</span>
			</div>
		{/if}

		<FormField
			label="Comprador"
			name="comprador"
			value={form.comprador}
			onchange={(v) => (form.comprador = v)}
			placeholder="Nombre del comprador"
			disabled={readonly}
		/>
		<FormField
			label="Notas"
			name="notas"
			type="textarea"
			value={form.notas}
			onchange={(v) => (form.notas = v)}
			placeholder="Detalles de la venta..."
			disabled={readonly}
		/>
		{#if !readonly}
			<button
				type="submit"
				disabled={saving || !form.animal_id || !form.motivo_venta}
				class="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 py-4 text-base font-bold text-white shadow-sm transition-colors active:bg-amber-700 disabled:opacity-50"
			>
				<Save size={20} />
				{#if saving}
					Guardando...
				{:else if saleId}
					Guardar cambios
				{:else}
					Registrar venta
				{/if}
			</button>
		{/if}
	</form>
{/if}
