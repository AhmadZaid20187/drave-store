import ProductShowcase from "@/components/sections/ProductShowcase";
import { getHomeProducts } from "@/lib/products";

// New Arrivals: the newest drops, chosen in the admin with "New arrival".
// Texts and how many come from /admin/homepage. Hidden when nothing is ticked.
export default async function NewArrivals({ label = "Just Dropped", title = "New Arrivals", limit = 8 }) {
  const products = await getHomeProducts("new", limit);
  return (
    <ProductShowcase
      id="new-arrivals-title"
      label={label}
      title={title}
      products={products}
    />
  );
}
