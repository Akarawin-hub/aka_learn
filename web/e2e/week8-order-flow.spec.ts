import { expect, test } from "@playwright/test";

const orderResponse = {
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

test("rejects invalid quantities before sending a request", async ({ page }) => {
  for (const quantity of ["", "0", "100", "1.5"]) {
    let requests = 0;
    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/week8/orders"
      ) {
        requests += 1;
      }
    });

    await page.goto("/week8");
    await page.getByLabel("จำนวน").fill(quantity);
    await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

    await expect(
      page.getByText("กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99"),
    ).toBeVisible();
    expect(requests).toBe(0);
    page.removeAllListeners("request");
  }
});

test("accepts quantities 1 and 99", async ({ page }) => {
  for (const quantity of ["1", "99"]) {
    await page.goto("/week8");
    await page.getByLabel("จำนวน").fill(quantity);
    await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

    await expect(page.getByRole("status")).toContainText("week8-order-1");
    await expect(page.getByRole("status")).toContainText("placed");
    await expect(page.getByRole("status")).toContainText("unpaid");
  }
});

test("sends only productId and quantity and shows the success response", async ({
  page,
}) => {
  let requestBody: unknown;
  let responseStatus: number | undefined;

  page.on("request", (request) => {
    if (
      request.method() === "POST" &&
      new URL(request.url()).pathname === "/api/week8/orders"
    ) {
      requestBody = request.postDataJSON();
    }
  });
  page.on("response", (response) => {
    if (
      response.request().method() === "POST" &&
      new URL(response.url()).pathname === "/api/week8/orders"
    ) {
      responseStatus = response.status();
    }
  });

  await page.goto("/week8");
  await page.getByLabel("จำนวน").fill("2");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("status")).toContainText("week8-order-1");
  await expect(page.getByRole("status")).toContainText("สมุด 2 เล่ม");
  await expect(page.getByRole("status")).toContainText("258 บาท");
  await expect(page.getByRole("status")).toContainText("placed");
  await expect(page.getByRole("status")).toContainText("unpaid");
  expect(responseStatus).toBe(201);
  expect(requestBody).toEqual({ productId: "notebook", quantity: 2 });
});

test("shows pending feedback and disables repeat submission", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/week8/orders", async (route) => {
    requests += 1;
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.fulfill({ status: 201, json: orderResponse });
  });

  await page.goto("/week8");
  await page.getByLabel("จำนวน").fill("2");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).dblclick({ delay: 20 });

  await expect(page.getByRole("status")).toContainText("กำลังส่งคำสั่งซื้อ");
  await expect(
    page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }),
  ).toBeDisabled();
  await expect(page.getByRole("status")).toContainText("week8-order-1");
  expect(requests).toBe(1);
});

test("returns 422 for an unknown product", async ({ request }) => {
  const response = await request.post("/api/week8/orders", {
    data: { productId: "unknown-product", quantity: 2 },
  });

  expect(response.status()).toBe(422);
  const body = await response.json();
  expect(body).toMatchObject({
    error: {
      code: "INVALID_ORDER",
      message: "ตรวจสอบสินค้าและจำนวน",
    },
  });
});

test("shows an HTTP error and keeps the form values", async ({ page }) => {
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
  await expect(page.getByLabel("จำนวน")).toHaveValue("2");
  await expect(
    page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }),
  ).toBeEnabled();
});

test("shows a network error when the request is aborted", async ({ page }) => {
  await page.route("**/api/week8/orders", (route) => route.abort());

  await page.goto("/week8");
  await page.getByLabel("จำนวน").fill("2");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("alert")).toContainText("เชื่อมต่อไม่ได้");
  await expect(page.getByLabel("จำนวน")).toHaveValue("2");
  await expect(
    page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }),
  ).toBeEnabled();
});
