import { Banknote, RotateCcw, Shirt, Truck } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

// Benefits: four-item row under the hero (2 x 2 on phones, 1 x 4 on desktop).
// Server component; each item fades in with Reveal, one after another.

const BENEFITS = [
  { Icon: Truck, title: "Free Delivery", text: "On orders above ৳5,000" },
  { Icon: RotateCcw, title: "Easy Returns", text: "Simple exchanges and returns" },
  { Icon: Banknote, title: "Cash on Delivery", text: "Pay when it arrives" },
  { Icon: Shirt, title: "Quality Fabric", text: "Heavyweight cotton, built to last" },
];

// Dividers: a cross on phones (2 x 2), vertical lines on desktop (1 x 4)
const BORDERS = [
  "border-r border-b lg:border-b-0",
  "border-b lg:border-b-0 lg:border-r",
  "border-r",
  "",
];

export default function Benefits() {
  return (
    <section aria-label="Why shop with DRAVE" className="border-b border-line bg-white">
      <ul className="container-drave grid grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map(({ Icon, title, text }, i) => (
          <li key={title} className={`border-line ${BORDERS[i]}`}>
            <Reveal delay={i * 0.1} y={16} className="flex items-center gap-3 px-2 py-7 sm:gap-4 sm:px-6">
              <Icon className="h-5 w-5 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
              <div>
                <h2 className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink">
                  {title}
                </h2>
                <p className="mt-0.5 text-xs text-neutral-500">{text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
