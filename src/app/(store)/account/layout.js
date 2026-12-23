import AccountNav from "@/components/account/AccountNav";
import { requireUser } from "@/lib/session";

// /account/*: signed-in users only, with the account menu beside every page.
// requireUser is the real check (proxy.js only looks for a cookie).
// instant = false: everything here depends on who is signed in.
export const instant = false;

export const metadata = {
  title: { default: "Account", template: "%s | Account | DRAVE" },
  robots: { index: false },
};

export default async function AccountLayout({ children }) {
  const user = await requireUser("/account");

  return (
    <div className="bg-paper print:bg-white">
      <div className="container-drave py-8 pb-24 lg:py-14 print:py-0">
        <div className="lg:flex lg:items-start lg:gap-16">
          <aside className="mb-8 print:hidden lg:sticky lg:top-[124px] lg:mb-0 lg:w-[220px] lg:shrink-0">
            <AccountNav name={user.name} />
          </aside>
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
