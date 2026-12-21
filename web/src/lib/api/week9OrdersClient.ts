export type Week8OrderRequest = {
  productId: string;
  quantity: number;
};

export type Week8OrderClientResult =
  | { kind: "success"; body: unknown }
  | { kind: "http-error"; status: number; body: unknown }
  | { kind: "network-error" };

const ordersPath = "/api/week8/orders";

export async function placeWeek8Order(
  order: Week8OrderRequest,
): Promise<Week8OrderClientResult> {
  let response: Response;

  try {
    response = await fetch(ordersPath, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        productId: order.productId,
        quantity: order.quantity,
      }),
    });
  } catch {
    return { kind: "network-error" };
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Keep the HTTP status even when the response body is not valid JSON.
  }

  if (!response.ok) {
    return {
      kind: "http-error",
      status: response.status,
      body,
    };
  }

  return { kind: "success", body };
}
