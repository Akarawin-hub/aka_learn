import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { findWeek8Product } from "../../../../lib/week8/mockCatalog";

type OrderRequest = {
  productId: unknown;
  quantity: unknown;
};

function invalidOrder() {
  return json(
    {
      error: {
        code: "INVALID_ORDER",
        message: "ตรวจสอบสินค้าและจำนวน",
      },
    },
    { status: 422 },
  );
}

export const POST: RequestHandler = async ({ request }) => {
  let body: OrderRequest;

  try {
    const payload: unknown = await request.json();
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
      return invalidOrder();
    }
    body = payload as OrderRequest;
  } catch {
    return invalidOrder();
  }

  const product = findWeek8Product(body.productId);
  const quantity = body.quantity;

  if (
    !product ||
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 99
  ) {
    return invalidOrder();
  }

  const lineTotalSatang = product.unitPriceSatang * quantity;

  return json(
    {
      orderId: "week8-order-1",
      orderStatus: "placed",
      paymentStatus: "unpaid",
      item: {
        productId: product.productId,
        productName: product.productName,
        unitPriceSatang: product.unitPriceSatang,
        quantity,
        lineTotalSatang,
      },
      totalSatang: lineTotalSatang,
    },
    { status: 201 },
  );
};
