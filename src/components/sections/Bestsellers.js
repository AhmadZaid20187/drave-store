import ProductShowcase from "@/components/sections/ProductShowcase";
import { getHomeProducts } from "@/lib/products";

// Bestsellers: products ticked "Bestseller" in the admin. Second product row
// on the homepage, on paper so it reads apart from New Arrivals above it.
// Texts and how many come from /admin/homepage.
export default async function Bestsellers({ label = "The Selection", title = "Bestsellers", limit = 8 }) {
  const products = await getHomeProducts("bestsellers", limit);
  return (
    <ProductShowcase
      id="bestsellers-title"
      label={label}
      title={title}
      products={products}
      tone="bg-paper"
    />
  );
}
