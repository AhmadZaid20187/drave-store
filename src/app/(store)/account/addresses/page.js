import AddressBook from "@/components/account/AddressBook";
import { getProfile } from "@/lib/profile";
import { requireUser } from "@/lib/session";
import { MAX_ADDRESSES } from "@/models/user-profile";

// /account/addresses: saved delivery addresses (add, edit, delete, default).

export const metadata = { title: "Addresses" };

export default async function AccountAddressesPage() {
  const user = await requireUser("/account/addresses");
  const { addresses } = await getProfile(user.id);

  return (
    <div>
      <header className="mb-10">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">My account</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Addresses</h1>
      </header>
      <AddressBook addresses={addresses} max={MAX_ADDRESSES} />
    </div>
  );
}
