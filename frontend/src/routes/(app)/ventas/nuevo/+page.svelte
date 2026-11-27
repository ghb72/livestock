<script lang="ts">
	import BackButton from '$lib/components/BackButton.svelte';
	import SaleForm from '$lib/components/SaleForm.svelte';
</script>

<div class="mx-auto max-w-lg">
	<div class="mb-4 flex items-center gap-3">
		<BackButton fallback="/ventas" />
		<h2 class="text-xl font-bold text-gray-800">Registrar venta</h2>
	</div>

	<SaleForm />
</div>
