import Image from 'next/image'
import Reveal from '@/components/ui/Reveal'

const SWATCHES = [
  { name: 'ink', cls: 'bg-ink', text: 'text-white' },
  { name: 'ink-3', cls: 'bg-ink-3', text: 'text-white' },
  { name: 'bone', cls: 'bg-bone', text: 'text-ink' },
  { name: 'cream', cls: 'bg-cream', text: 'text-ink' },
  { name: 'paper', cls: 'bg-paper border border-line', text: 'text-ink' },
]

const MARQUEE_ITEMS = ['Free shipping above ৳5,000', 'New drop live', 'Cash on delivery', 'Built different']

export default function DesignCheckPage() {
  return (
    <main>
      {/* Dark section with grain */}
      <section className="grain bg-ink text-white py-24">
        <div className="container-drave relative z-10">
          <Image
            src="/logo.png"
            alt="DRAVE"
            width={112}
            height={55}
            className="h-9 w-auto brightness-0 invert mb-10"
            priority
          />
          <p className="text-[11px] tracking-[0.3em] uppercase text-white/60 mb-6">Design check</p>
          <h1 className="font-serif text-5xl md:text-7xl font-medium leading-[0.95] tracking-tight">
            Built Different.<br />Worn Proud.
          </h1>
        </div>
      </section>

      {/* Marquee strip */}
      <div className="bg-bone border-y border-line overflow-hidden py-3">
        <div className="flex w-max animate-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              key={i}
              className="mx-8 text-[11px] tracking-[0.25em] uppercase text-ink whitespace-nowrap"
            >
              {item} <span className="ml-8 text-[#A3A3A3]">/</span>
            </span>
          ))}
        </div>
      </div>

      {/* Colors + reveal */}
      <section className="container-drave py-20">
        <Reveal>
          <p className="text-[11px] tracking-[0.25em] uppercase text-[#A3A3A3] mb-2">Palette</p>
          <h2 className="font-serif text-4xl font-medium mb-10">Colors</h2>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {SWATCHES.map((s, i) => (
            <Reveal key={s.name} delay={i * 0.08}>
              <div className={`${s.cls} ${s.text} h-28 p-4 flex items-end text-xs tracking-widest uppercase`}>
                {s.name}
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  )
}