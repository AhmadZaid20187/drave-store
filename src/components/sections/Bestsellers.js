import ProductShowcase from "@/components/sections/ProductShowcase";
import { getHomeProducts } from "@/lib/products";

// Bestsellers: products ticked "Bestseller" in the admin. Second product row
// on the homepage, on paper so it reads apart from New Arrivals above it.
export default async function Bestsellers() {
  const products = await getHomeProducts("bestsellers");
  return (
    <ProductShowcase
      id="bestsellers-title"
      label="The Selection"
      title="Bestsellers"
      products={products}
      tone="bg-paper"
    />
  );
}
