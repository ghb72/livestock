<script lang="ts">
	import { page } from '$app/state';
	import { Edit } from 'lucide-svelte';
	import BackButton from '$lib/components/BackButton.svelte';
	import SaleForm from '$lib/components/SaleForm.svelte';

	const saleId = $derived(page.params.id);
</script>

<div class="mx-auto max-w-lg">
	<div class="mb-4 flex items-center justify-between gap-3">
		<div class="flex items-center gap-3">
			<BackButton fallback="/ventas" />
			<h2 class="text-xl font-bold text-gray-800">Detalle de venta</h2>
		</div>
		<a
			href="/ventas/{saleId}/editar"
			class="rounded-full bg-amber-100 p-2.5 text-amber-700 hover:bg-amber-200"
			aria-label="Editar"
		>
			<Edit size={18} />
		</a>
	</div>

	<SaleForm {saleId} readonly />
</div>
