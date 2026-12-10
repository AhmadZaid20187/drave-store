import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

// Store shell: announcement bar + navbar on top, then the page, then the footer.
// The announcement bar is passed into the Navbar so both sit in one fixed header
// and the bar can collapse on scroll.
export default function StoreLayout({ children }) {
  return (
    <>
      <Navbar announcement={<AnnouncementBar />} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
    </>
  );
}
