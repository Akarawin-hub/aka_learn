<script lang="ts">
    type CatalogItem = { id: string; name: string; unitPriceSatang: number };

    let items = $state<CatalogItem[]>([]);
    let message = $state("");

    async function loadCatalog() {
        try {
            const response = await fetch("/week5/catalog.json");
            if (!response.ok) throw new Error("HTTP " + response.status);
            items = await response.json();
            message = "";
        } catch {
            items = [];
            message = "โหลดข้อมูลจำลองไม่สำเร็จ";
        }
    }
</script>

<main>
    <h1>รายการสินค้าตัวอย่าง</h1>
    <button type="button" onclick={loadCatalog}>โหลดข้อมูลจำลอง</button>
    <div id="catalog-result">
        {#each items as item (item.id)}
            <p>{item.name} — {item.unitPriceSatang} สตางค์</p>
        {/each}
        {#if message}<p role="alert">{message}</p>{/if}
    </div>
</main>
