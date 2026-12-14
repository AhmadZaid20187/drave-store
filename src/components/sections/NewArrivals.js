import ProductShowcase from "@/components/sections/ProductShowcase";
import { getHomeProducts } from "@/lib/products";

// New Arrivals: the newest drops, chosen in the admin with "New arrival".
// First product row on the homepage. Hidden when nothing is ticked.
export default async function NewArrivals() {
  const products = await getHomeProducts("new");
  return (
    <ProductShowcase
      id="new-arrivals-title"
      label="Just Dropped"
      title="New Arrivals"
      products={products}
    />
  );
}
