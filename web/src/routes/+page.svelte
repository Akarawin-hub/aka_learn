<script lang="ts">
    let quantity = $state(0);
</script>

<svelte:head>
    <title>Mini Ecommerce</title>
</svelte:head>

<header>
    <h1>Mini Ecommerce</h1>
    <nav aria-label="เมนูหลัก">
        <a href="#catalog">Catalog</a>
    </nav>
</header>

<main>
    <section id="catalog" aria-labelledby="notebook-title">
        <h2 id="notebook-title">สมุดบันทึก</h2>
        <p>฿129.00</p>
        <button type="button" onclick={() => (quantity += 1)}>เพิ่มสินค้าตัวอย่าง</button>
    </section>
    <p role="status">จำนวนในตะกร้า: {quantity}</p>
</main>
