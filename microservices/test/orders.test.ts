import { afterEach, beforeEach, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import { drizzle, type BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../src/db/schema";
import { cancelOrder, createOrder, getOrder } from "../src/orders";

let sqlite: Database;
let db: BunSQLiteDatabase<typeof schema>;

beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: "./drizzle" });
  db.insert(schema.products).values({
    id: "pen-01",
    sku: "PEN-01",
    name: "Pen",
    priceCents: 12900,
    createdAt: new Date(),
  }).run();
});

afterEach(() => sqlite.close());

function createForA(quantity = 2) {
  const result = createOrder(db, "actor-a", { productId: "pen-01", quantity });
  if (result.kind !== "created") throw new Error("Expected order creation");
  return result;
}

function counts() {
  return {
    orders: db.select().from(schema.orders).all().length,
    items: db.select().from(schema.orderItems).all().length,
  };
}

for (const quantity of [1, 5]) {
  test("accepts quantity " + quantity, () => {
    const result = createForA(quantity);
    expect(result.order.status).toBe("pending");
    expect(result.order.ownerId).toBe("actor-a");
    expect(result.item.quantity).toBe(quantity);
    expect(result.item.unitPriceCents).toBe(12900);
    expect(counts()).toEqual({ orders: 1, items: 1 });
  });
}

for (const quantity of [0, 6, -1, 1.5, NaN]) {
  test("rejects quantity " + quantity, () => {
    expect(createOrder(db, "actor-a", { productId: "pen-01", quantity }))
      .toEqual({ kind: "invalid_input" });
    expect(counts()).toEqual({ orders: 0, items: 0 });
  });
}

test("rolls back the order for a missing product", () => {
  expect(createOrder(db, "actor-a", { productId: "missing", quantity: 1 }))
    .toEqual({ kind: "product_not_found" });
  expect(counts()).toEqual({ orders: 0, items: 0 });
});

test("ignores client-supplied price, name and owner", () => {
  const input = {
    productId: "pen-01", quantity: 2, priceCents: 1,
    productName: "Changed", ownerId: "actor-b",
  };
  const result = createOrder(db, "actor-a", input);
  expect(result.kind).toBe("created");
  if (result.kind !== "created") throw new Error("Expected order creation");
  expect(result.order.ownerId).toBe("actor-a");
  expect(result.item.productNameSnapshot).toBe("Pen");
  expect(result.item.unitPriceCents).toBe(12900);
});

test("keeps the original name and price after product changes", () => {
  const { order } = createForA();
  db.update(schema.products).set({ name: "New pen", priceCents: 14900 })
    .where(eq(schema.products.id, "pen-01")).run();
  const saved = getOrder(db, "actor-a", order.id);
  expect(saved?.items[0]?.productNameSnapshot).toBe("Pen");
  expect(saved?.items[0]?.unitPriceCents).toBe(12900);
});

test("only the owner can read or cancel a pending order", () => {
  const { order, item } = createForA();
  expect(getOrder(db, "actor-a", order.id)?.items[0]?.id).toBe(item.id);
  expect(getOrder(db, "actor-b", order.id)).toBeNull();
  expect(cancelOrder(db, "actor-b", order.id)).toEqual({ kind: "order_not_found" });
  expect(getOrder(db, "actor-a", order.id)?.order.status).toBe("pending");
  const cancelled = cancelOrder(db, "actor-a", order.id);
  expect(cancelled.kind).toBe("cancelled");
  expect(getOrder(db, "actor-a", order.id)?.order.status).toBe("cancelled");
  expect(getOrder(db, "actor-a", order.id)?.items[0]).toEqual(item);
});

for (const status of ["confirmed", "cancelled"] as const) {
  test("rejects cancellation of a " + status + " order", () => {
    const { order } = createForA();
    db.update(schema.orders).set({ status }).where(eq(schema.orders.id, order.id)).run();
    expect(cancelOrder(db, "actor-a", order.id)).toEqual({ kind: "invalid_transition" });
    expect(getOrder(db, "actor-a", order.id)?.order.status).toBe(status);
  });
}

test("rolls back both rows when inserting an item fails", () => {
  sqlite.exec("CREATE TRIGGER fail_item BEFORE INSERT ON order_items BEGIN SELECT RAISE(ABORT, 'forced item failure'); END;");
  expect(() => createOrder(db, "actor-a", { productId: "pen-01", quantity: 2 }))
    .toThrow();
  expect(counts()).toEqual({ orders: 0, items: 0 });
  expect(db.select().from(schema.products).all()).toHaveLength(1);
});