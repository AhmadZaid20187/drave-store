"use server";

import { revalidatePath, updateTag } from "next/cache";
import {
  CollectionError,
  deleteCollection,
  saveCollection,
  searchProductsForPicker,
  setCollectionFlag,
} from "@/lib/admin-collections";
import { getAdmin } from "@/lib/session";

// Server actions for /admin/collections. Each one checks the admin role itself,
// because a server action can be called without opening the page.

const NOT_ADMIN = { error: "Only admins can change collections. Please sign in again." };

// Collections show on /collections, each /collections/[slug] and the homepage.
// updateTag expires the cached collection reads; revalidatePath re-renders the pages.
function refreshStore(...slugs) {
  updateTag("collections");
  revalidatePath("/");
  revalidatePath("/collections");
  for (const slug of new Set(slugs.filter(Boolean))) revalidatePath(`/collections/${slug}`);
  revalidatePath("/admin/collections", "layout");
}

function failed(error, fallback) {
  if (error instanceof CollectionError) {
    return { error: error.message, fieldErrors: error.fieldErrors, code: error.code };
  }
  console.error(fallback, error);
  return { error: "Something went wrong. Please try again." };
}

export async function saveCollectionAction(payload) {
  const { id, input, updatedAt } = payload ?? {};
  if (!(await getAdmin())) return NOT_ADMIN;
  try {
    const saved = await saveCollection({ id, input, updatedAt });
    refreshStore(saved.slug, saved.oldSlug);
    return { ok: true, id: saved.id, slug: saved.slug };
  } catch (error) {
    return failed(error, "Saving collection failed:");
  }
}

export async function setCollectionFlagAction(id, field, value) {
  if (!(await getAdmin())) return NOT_ADMIN;
  try {
    const { slug } = await setCollectionFlag(id, field, value);
    refreshStore(slug);
    return { ok: true };
  } catch (error) {
    return failed(error, "Updating collection failed:");
  }
}

export async function deleteCollectionAction(id) {
  if (!(await getAdmin())) return NOT_ADMIN;
  try {
    const { slug } = await deleteCollection(id);
    refreshStore(slug);
    return { ok: true };
  } catch (error) {
    return failed(error, "Deleting collection failed:");
  }
}

// Product picker search in the collection form (read only)
export async function searchCollectionProductsAction(q) {
  if (!(await getAdmin())) return NOT_ADMIN;
  try {
    return { ok: true, products: await searchProductsForPicker(q) };
  } catch (error) {
    return failed(error, "Product search failed:");
  }
}
