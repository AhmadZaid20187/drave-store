import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import ProductGallery from "@/components/product/ProductGallery";
import ProductOptions from "@/components/product/ProductOptions";
import Accordion from "@/components/ui/Accordion";
import Reveal from "@/components/ui/Reveal";
import { formatCategory, formatPrice } from "@/lib/format";
import {
  getActiveProductSlugs,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/products";
import { ProductSkeleton } from "./loading";

// /products/[slug]: product page with gallery, options, details and
// "You may also like". Active products only; anything else shows not-found.js.
// params is read inside <Suspense> so clicks from the shop show the skeleton
// straight away (Next.js 16 instant navigation).

// Prerender every active product at build time. Cache Components needs at
// least one value here, so an empty shop returns a placeholder that 404s.
export async function generateStaticParams() {
  const slugs = await getActiveProductSlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "placeholder" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params; // Next.js 16: params is a Promise
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.description,
      images: [{ url: product.images[0], alt: product.name }],
    },
  };
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

// Text for the details accordion. The same for every product for now.
function detailSections(product) {
  return [
    {
      id: "description",
      title: "Description",
      content: <p>{product.description}</p>,
    },
    {
      id: "fabric",
      title: "Fabric & Care",
      content: (
        <ul className="space-y-2">
          <li>Machine wash cold, inside out, with similar colors.</li>
          <li>Do not bleach. Tumble dry low or hang to dry.</li>
          <li>Iron on low heat if needed; avoid ironing prints.</li>
        </ul>
      ),
    },
    {
      id: "delivery",
      title: "Delivery & Returns",
      content: (
        <div className="space-y-2">
          <p>Free delivery on orders above ৳5,000.</p>
          <p>Simple exchanges and returns on unworn items with tags attached.</p>
        </div>
      ),
    },
    {
      id: "cod",
      title: "Cash on Delivery",
      content: <p>Cash on delivery is available. Pay in cash when your order arrives.</p>,
    },
  ];
}

async function ProductContent({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.category, product.slug);
  const onSale = product.compareAtPrice > product.price;

  return (
    <div className="pb-24">
      <div className="container-drave">
        {/* Phones: a simple back link (the full breadcrumb is too long to fit) */}
        <div className="py-5 md:hidden">
          <Link
            href="/shop"
            className="-ml-1 inline-flex items-center gap-1.5 p-1 text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-60"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to shop
          </Link>
        </div>

        {/* Tablet and desktop: breadcrumb */}
        <nav aria-label="Breadcrumb" className="hidden py-6 md:block">
          <ol className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-neutral-400">
            <li>
              <Link href="/shop" className="hover:text-ink">
                Shop
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3 w-3" />
            </li>
            <li>
              <Link href={`/shop?category=${product.category}`} className="hover:text-ink">
                {formatCategory(product.category)}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3 w-3" />
            </li>
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />

          {/* Details stay in view next to the gallery on desktop */}
          <div className="lg:sticky lg:top-[124px] lg:self-start">
            <Reveal y={12}>
              <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-neutral-400">
                DRAVE / {formatCategory(product.category)}
              </p>
              <h1 className="mb-4 font-serif text-3xl font-medium leading-tight text-ink md:text-4xl">
                {product.name}
              </h1>
              <p className="mb-6 flex items-baseline gap-3">
                <span className="text-2xl font-medium text-ink">{formatPrice(product.price)}</span>
                {onSale && (
                  <span className="text-base text-neutral-400 line-through">
                    <span className="sr-only">Was </span>
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
              </p>
              <p className="mb-8 border-b border-line pb-8 text-sm leading-relaxed text-neutral-600">
                {product.description}
              </p>
            </Reveal>

            <Reveal y={12} delay={0.1}>
              <ProductOptions product={product} />
            </Reveal>

            <Reveal y={12} delay={0.2} className="mt-10">
              <Accordion items={detailSections(product)} defaultOpen="description" />
            </Reveal>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container-drave mt-24 md:mt-32">
          <Reveal>
            <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-neutral-400">
              More from DRAVE
            </p>
            <h2
              id="related-title"
              className="mb-10 font-serif text-3xl font-medium text-ink md:text-4xl"
            >
              You May Also Like
            </h2>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {related.map((item, i) => (
              <Reveal key={item.id} delay={(i % 4) * 0.08}>
                <ProductCard product={item} index={i} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
