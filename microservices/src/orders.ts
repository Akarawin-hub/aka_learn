import { and, eq } from "drizzle-orm";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import * as schema from "./db/schema";
import { orderItems, orders, products } from "./db/schema";

type OrderDatabase = BunSQLiteDatabase<typeof schema>;
type CreateOrderInput = { productId: string; quantity: number };

class ProductNotFound extends Error {}

export function createOrder(db: OrderDatabase, actorId: string, input: CreateOrderInput) {
  if (
    typeof actorId !== "string" || !actorId.trim() ||
    !input || typeof input.productId !== "string" || !input.productId.trim() ||
    !Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 5
  ) {
    return { kind: "invalid_input" } as const;
  }

  try {
    return db.transaction((tx) => {
      const order = tx.insert(orders).values({
        id: crypto.randomUUID(),
        ownerId: actorId,
        status: "pending",
        createdAt: new Date(),
      }).returning().get();

      const product = tx.select().from(products)
        .where(eq(products.id, input.productId)).get();
      if (!product) throw new ProductNotFound();

      const item = tx.insert(orderItems).values({
        id: crypto.randomUUID(),
        orderId: order.id,
        productId: product.id,
        productNameSnapshot: product.name,
        unitPriceCents: product.priceCents,
        quantity: input.quantity,
      }).returning().get();

      return { kind: "created", order, item } as const;
    });
  } catch (error) {
    if (error instanceof ProductNotFound) return { kind: "product_not_found" } as const;
    throw error;
  }
}

export function getOrder(db: OrderDatabase, actorId: string, orderId: string) {
  const order = db.select().from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.ownerId, actorId))).get();
  if (!order) return null;

  const items = db.select().from(orderItems)
    .where(eq(orderItems.orderId, order.id)).all();
  return { order, items };
}

export function cancelOrder(db: OrderDatabase, actorId: string, orderId: string) {
  return db.transaction((tx) => {
    const owned = tx.select().from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.ownerId, actorId))).get();
    if (!owned) return { kind: "order_not_found" } as const;
    if (owned.status !== "pending") return { kind: "invalid_transition" } as const;

    const order = tx.update(orders).set({ status: "cancelled" })
      .where(and(
        eq(orders.id, orderId),
        eq(orders.ownerId, actorId),
        eq(orders.status, "pending"),
      )).returning().get();
    if (!order) return { kind: "invalid_transition" } as const;
    return { kind: "cancelled", order } as const;
  });
}