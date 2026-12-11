import ProfileForm from "@/components/account/ProfileForm";
import { getProfile } from "@/lib/profile";
import { requireUser } from "@/lib/session";

// /account/profile: name and phone.

export const metadata = { title: "Profile" };

export default async function AccountProfilePage() {
  const user = await requireUser("/account/profile");
  const { phone } = await getProfile(user.id);

  return (
    <div>
      <header className="mb-10">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">My account</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Profile</h1>
      </header>
      <ProfileForm name={user.name} email={user.email} phone={phone} />
    </div>
  );
}
