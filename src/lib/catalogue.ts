import raw from "../../data/catalogue.json";
import type { Product } from "./types";
export const demoProducts: Product[] = raw.map(
  ({ demo_price_minor, ...p }, index) => ({
    ...p,
    category: p.category as Product["category"],
    price_minor: demo_price_minor,
    stock: index === 5 ? 0 : 12 + (index % 7),
  }),
);
