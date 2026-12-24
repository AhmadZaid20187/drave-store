"use server";

import { revalidatePath, updateTag } from "next/cache";
import { HeroError, saveHeroSlides } from "@/lib/hero";
import { getAdmin } from "@/lib/session";

// Server action for /admin/homepage/hero. Checks the admin role itself, because a
// server action can be called without opening the page.
export async function saveHeroAction(payload) {
  const { slides, updatedAt } = payload ?? {};
  const admin = await getAdmin();
  if (!admin) return { error: "Only admins can change the hero. Please sign in again." };

  try {
    await saveHeroSlides({ input: slides, updatedAt: updatedAt ?? null, admin });
  } catch (error) {
    if (error instanceof HeroError) {
      return { error: error.message, fieldErrors: error.fieldErrors, code: error.code };
    }
    console.error("Saving the hero failed:", error);
    return { error: "Could not save the hero. Please try again." };
  }

  updateTag("hero"); // the homepage reads the new slides on its next request
  revalidatePath("/");
  revalidatePath("/admin/homepage", "layout");
  return { ok: true };
}
