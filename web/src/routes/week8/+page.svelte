<script lang="ts">
  import { week8Catalog } from "../../lib/week8/mockCatalog";

  type OrderResponse = {
    orderId: string;
    orderStatus: string;
    paymentStatus: string;
    item: {
      productName: string;
      quantity: number;
    };
    totalSatang: number;
  };

  type Feedback =
    | { kind: "pending"; message: string }
    | { kind: "success"; order: OrderResponse }
    | { kind: "error"; message: string };

  let productId = $state(week8Catalog[0]?.productId ?? "");
  let quantity = $state("1");
  let validationMessage = $state("");
  let isSubmitting = $state(false);
  let feedback = $state<Feedback | null>(null);

  function isOrderResponse(payload: unknown): payload is OrderResponse {
    if (typeof payload !== "object" || payload === null) return false;
    const order = payload as Partial<OrderResponse>;
    return (
      typeof order.orderId === "string" &&
      typeof order.orderStatus === "string" &&
      typeof order.paymentStatus === "string" &&
      typeof order.totalSatang === "number" &&
      typeof order.item === "object" &&
      order.item !== null &&
      typeof order.item.productName === "string" &&
      typeof order.item.quantity === "number"
    );
  }

  async function submitOrder(event: SubmitEvent) {
    event.preventDefault();
    if (isSubmitting) return;

    validationMessage = "";
    feedback = null;

    const product = week8Catalog.find((item) => item.productId === productId);
    if (!product) {
      validationMessage = "กรุณาเลือกสินค้า";
      return;
    }

    const trimmedQuantity = quantity.trim();
    const parsedQuantity = Number(trimmedQuantity);
    if (
      !/^\d+$/.test(trimmedQuantity) ||
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 99
    ) {
      validationMessage = "กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99";
      return;
    }

    isSubmitting = true;
    feedback = { kind: "pending", message: "กำลังส่งคำสั่งซื้อ" };

    try {
      const response = await fetch("/api/week8/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: parsedQuantity,
        }),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        feedback = {
          kind: "error",
          message: response.ok
            ? "อ่านผลคำสั่งซื้อไม่ได้ กรุณาลองอีกครั้ง"
            : `HTTP ${response.status}: ส่งคำสั่งซื้อไม่สำเร็จ`,
        };
        return;
      }

      if (!response.ok) {
        const error =
          typeof payload === "object" && payload !== null
            ? (payload as { error?: { message?: unknown } }).error
            : undefined;
        const message =
          typeof error?.message === "string"
            ? error.message
            : "ส่งคำสั่งซื้อไม่สำเร็จ";
        feedback = {
          kind: "error",
          message: `HTTP ${response.status}: ${message}`,
        };
        return;
      }

      if (!isOrderResponse(payload)) {
        feedback = {
          kind: "error",
          message: "ข้อมูลผลคำสั่งซื้อไม่ตรงรูปแบบ กรุณาลองอีกครั้ง",
        };
        return;
      }

      feedback = { kind: "success", order: payload };
    } catch {
      feedback = {
        kind: "error",
        message: "เชื่อมต่อไม่ได้ กรุณาลองอีกครั้ง",
      };
    } finally {
      isSubmitting = false;
    }
  }

  function formatBaht(satang: number) {
    return `${(satang / 100).toLocaleString("th-TH", {
      maximumFractionDigits: 2,
    })} บาท`;
  }
</script>

<main>
  <h1>ส่งคำสั่งซื้อ</h1>
  <p>แบบฝึกหัดนี้ใช้ Web mock และไม่บันทึกคำสั่งซื้อถาวร</p>

  <form novalidate onsubmit={submitOrder}>
    <div>
      <label for="week8-product">สินค้า</label>
      <select id="week8-product" bind:value={productId} disabled={isSubmitting}>
        {#each week8Catalog as product (product.productId)}
          <option value={product.productId}>
            {product.productName} — {formatBaht(product.unitPriceSatang)}
          </option>
        {/each}
      </select>
    </div>

    <div>
      <label for="week8-quantity">จำนวน</label>
      <input
        id="week8-quantity"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        bind:value={quantity}
        aria-invalid={validationMessage ? "true" : undefined}
        aria-describedby="week8-quantity-error"
        disabled={isSubmitting}
      />
      <p id="week8-quantity-error" role={validationMessage ? "alert" : undefined}>
        {validationMessage}
      </p>
    </div>

    <button type="submit" disabled={isSubmitting}>
      ส่งคำสั่งซื้อ
    </button>
  </form>

  {#if feedback?.kind === "pending"}
    <p role="status" aria-live="polite">{feedback.message}...</p>
  {:else if feedback?.kind === "error"}
    <p role="alert">{feedback.message}</p>
  {:else if feedback?.kind === "success"}
    <section aria-labelledby="week8-result-heading" role="status" aria-live="polite">
      <h2 id="week8-result-heading">ส่งคำสั่งซื้อสำเร็จ</h2>
      <dl>
        <dt>เลขคำสั่งซื้อ</dt>
        <dd>{feedback.order.orderId}</dd>
        <dt>สถานะคำสั่งซื้อ</dt>
        <dd>{feedback.order.orderStatus}</dd>
        <dt>สถานะชำระเงิน</dt>
        <dd>{feedback.order.paymentStatus}</dd>
        <dt>รายการ</dt>
        <dd>
          {feedback.order.item.productName} {feedback.order.item.quantity} เล่ม
        </dd>
        <dt>ยอดรวมจาก response</dt>
        <dd>{formatBaht(feedback.order.totalSatang)}</dd>
      </dl>
    </section>
  {/if}
</main>
