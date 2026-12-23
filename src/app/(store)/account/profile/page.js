import DeleteAccount from "@/components/account/DeleteAccount";
import ProfileForm from "@/components/account/ProfileForm";
import { getDeleteBlockReason } from "@/lib/account-deletion";
import { getProfile } from "@/lib/profile";
import { requireUser } from "@/lib/session";

// /account/profile: name and phone, and "Delete account" at the bottom
// (blocked for admins and while an order is in progress).

export const metadata = { title: "Profile" };

export default async function AccountProfilePage() {
  const user = await requireUser("/account/profile");
  const [{ phone }, blockedReason] = await Promise.all([getProfile(user.id), getDeleteBlockReason(user)]);

  return (
    <div>
      <header className="mb-10">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">My account</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Profile</h1>
      </header>
      <ProfileForm name={user.name} email={user.email} phone={phone} />
      <DeleteAccount blockedReason={blockedReason} />
    </div>
  );
}
