import CartDrawer from "@/components/cart/CartDrawer";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import { CartProvider } from "@/context/CartContext";
import { isHomeHeroActive } from "@/lib/homepage";

// Store shell: announcement bar + navbar on top, then the page, then the footer.
// The announcement bar is passed into the Navbar so both sit in one fixed header
// and the bar can collapse on scroll.
// CartProvider gives every store page the cart; the drawer sits on top of all.
// WhatsAppFloat is the round chat button bottom-right (store pages only).
// homeHero: whether the homepage hero is on (/admin/homepage); the navbar is
// see-through over it only then.
// On paper (invoices) only the page itself is printed: print:hidden.
export default async function StoreLayout({ children }) {
  const homeHero = await isHomeHeroActive();
  return (
    <CartProvider>
      <div className="print:hidden">
        <Navbar announcement={<AnnouncementBar />} homeHero={homeHero} />
      </div>
      <main className="min-h-[60vh] print:min-h-0">{children}</main>
      <div className="print:hidden">
        <Footer />
        <WhatsAppFloat />
        <CartDrawer />
      </div>
    </CartProvider>
  );
}
