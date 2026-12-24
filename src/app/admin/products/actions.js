"use server";

import { revalidatePath, updateTag } from "next/cache";
import { ProductError, deleteOrHideProduct, saveProduct } from "@/lib/admin-products";
import { getAdmin } from "@/lib/session";

// Server actions for /admin/products. Each one checks the admin role itself,
// because a server action can be called without opening the page.

const NOT_ADMIN = { error: "Only admins can change products. Please sign in again." };

// The store shows products on the homepage, /shop, collections and each product page.
// updateTag expires every cached product read at once; revalidatePath
// re-renders those pages too.
function refreshStore(...slugs) {
  updateTag("products");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/collections", "layout"); // collections list and every collection page
  for (const slug of new Set(slugs.filter(Boolean))) revalidatePath(`/products/${slug}`);
  revalidatePath("/admin", "layout");
}

export async function saveProductAction(payload) {
  const { id, input, updatedAt } = payload ?? {};
  if (!(await getAdmin())) return NOT_ADMIN;

  try {
    const saved = await saveProduct({ id, input, updatedAt });
    refreshStore(saved.slug, saved.oldSlug);
    return { ok: true, id: saved.id, slug: saved.slug };
  } catch (error) {
    if (error instanceof ProductError) {
      return { error: error.message, fieldErrors: error.fieldErrors, code: error.code };
    }
    console.error("Saving product failed:", error);
    return { error: "Could not save the product. Please try again." };
  }
}

export async function deleteProductAction(id) {
  if (!(await getAdmin())) return NOT_ADMIN;

  try {
    const result = await deleteOrHideProduct(id);
    refreshStore(result.slug);
    return result.hidden
      ? {
          ok: true,
          hidden: true,
          message: `This product is in ${result.orderCount} ${
            result.orderCount === 1 ? "order" : "orders"
          }, so it was hidden from the store instead of deleted. Old orders still show it.`,
        }
      : { ok: true, deleted: true };
  } catch (error) {
    if (error instanceof ProductError) return { error: error.message };
    console.error("Deleting product failed:", error);
    return { error: "Could not delete the product. Please try again." };
  }
}
