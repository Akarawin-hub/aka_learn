export type Week8Product = {
  productId: string;
  productName: string;
  unitPriceSatang: number;
};

export const week8Catalog: Week8Product[] = [
  {
    productId: "notebook",
    productName: "สมุด",
    unitPriceSatang: 12900,
  },
];

export function findWeek8Product(productId: unknown): Week8Product | undefined {
  if (typeof productId !== "string") return undefined;
  return week8Catalog.find((product) => product.productId === productId);
}
