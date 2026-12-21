import { expect, test } from "@playwright/test";

const successfulOrder = {
  orderId: "week8-order-1",
  orderStatus: "placed",
  paymentStatus: "unpaid",
  item: {
    productId: "notebook",
    productName: "สมุด",
    unitPriceSatang: 12900,
    quantity: 2,
    lineTotalSatang: 25800,
  },
  totalSatang: 25800,
};

test("page uses the client to post only productId and quantity", async ({
  page,
}) => {
  let requests = 0;

  await page.route("**/api/week8/orders", async (route) => {
    requests += 1;
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toEqual({
      productId: "notebook",
      quantity: 2,
    });
    await route.fulfill({ status: 201, json: successfulOrder });
  });

  await page.goto("/week8");
  await page.getByLabel("จำนวน").fill("2");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("status")).toContainText("week8-order-1");
  await expect(page.getByRole("status")).toContainText("258 บาท");
  await expect(page.getByRole("status")).toContainText("placed");
  await expect(page.getByRole("status")).toContainText("unpaid");
  expect(requests).toBe(1);
});

test("page shows an HTTP 422 result with the response body message", async ({
  page,
}) => {
  await page.route("**/api/week8/orders", (route) =>
    route.fulfill({
      status: 422,
      json: {
        error: {
          code: "INVALID_ORDER",
          message: "ตรวจสอบสินค้าและจำนวน",
        },
      },
    }),
  );

  await page.goto("/week8");
  await page.getByLabel("จำนวน").fill("2");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("alert")).toContainText("HTTP 422");
  await expect(page.getByRole("alert")).toContainText("ตรวจสอบสินค้าและจำนวน");
});

test("page shows an HTTP 500 result with the response body message", async ({
  page,
}) => {
  await page.route("**/api/week8/orders", (route) =>
    route.fulfill({
      status: 500,
      json: { error: { message: "ระบบขัดข้อง" } },
    }),
  );

  await page.goto("/week8");
  await page.getByLabel("จำนวน").fill("2");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("alert")).toContainText("HTTP 500");
  await expect(page.getByRole("alert")).toContainText("ระบบขัดข้อง");
});

test("page shows a network failure when the client receives no response", async ({
  page,
}) => {
  await page.route("**/api/week8/orders", (route) => route.abort());

  await page.goto("/week8");
  await page.getByLabel("จำนวน").fill("2");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("alert")).toContainText("เชื่อมต่อไม่ได้");
  await expect(page.getByRole("button", { name: "ส่งคำสั่งซื้อ" })).toBeEnabled();
});
