"use server";

import { revalidatePath, updateTag } from "next/cache";
import { HomepageError, saveHomepageSections } from "@/lib/homepage";
import { getAdmin } from "@/lib/session";

// Server action for /admin/homepage. Checks the admin role itself, because a
// server action can be called without opening the page.
export async function saveHomepageAction(payload) {
  const { sections, updatedAt } = payload ?? {};
  const admin = await getAdmin();
  if (!admin) return { error: "Only admins can change the homepage. Please sign in again." };

  try {
    await saveHomepageSections({ input: sections, updatedAt: updatedAt ?? null, admin });
  } catch (error) {
    if (error instanceof HomepageError) {
      return { error: error.message, fieldErrors: error.fieldErrors, code: error.code };
    }
    console.error("Saving the homepage failed:", error);
    return { error: "Could not save the homepage. Please try again." };
  }

  // The homepage and the store layout (navbar over the hero) read these
  updateTag("homepage");
  revalidatePath("/", "layout");
  revalidatePath("/admin/homepage", "layout");
  return { ok: true };
}
