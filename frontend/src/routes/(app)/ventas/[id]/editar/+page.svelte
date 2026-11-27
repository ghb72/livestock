<script lang="ts">
	import { page } from '$app/state';
	import BackButton from '$lib/components/BackButton.svelte';
	import SaleForm from '$lib/components/SaleForm.svelte';

	const saleId = $derived(page.params.id);
</script>

<div class="mx-auto max-w-lg">
	<div class="mb-4 flex items-center gap-3">
		<BackButton fallback={`/ventas/${saleId}`} />
		<h2 class="text-xl font-bold text-gray-800">Editar venta</h2>
	</div>

	<SaleForm {saleId} />
</div>
