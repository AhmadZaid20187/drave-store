import Image from "next/image";
import { Button } from "@heroui/react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6">
      <Image src="/assets/logo.png" alt="DRAVE" width={120} height={58} priority />
      <p className="text-xs uppercase tracking-[0.3em] text-muted">The Selection</p>
      <h1 className="font-serif text-5xl">Bestsellers</h1>
      <Button className="uppercase tracking-widest">Add to cart</Button>
    </main>
  );
}