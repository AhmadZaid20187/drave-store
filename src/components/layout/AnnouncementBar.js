// AnnouncementBar: the thin black promo bar above the navbar.
// Server component (no state). The Navbar collapses it when the page scrolls.
export default function AnnouncementBar() {
  return (
    <div className="flex h-9 items-center justify-center bg-ink px-4">
      <p className="text-center text-[10px] font-light uppercase tracking-[0.2em] text-white/90 md:text-[11px]">
        Free shipping on orders above ৳5,000
      </p>
    </div>
  );
}
