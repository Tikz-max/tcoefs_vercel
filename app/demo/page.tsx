import Link from "next/link";

const demos = [
  { href: "/demo/aurora", name: "1. Aurora", text: "The blog's family, made more formal: dark emerald hero with aurora glow, kinetic headline, glass header, bento proof tiles, photo rail and outline wordmark." },
  { href: "/demo/cinematic", name: "2. Cinematic", text: "Photography first: full-screen photographs with slow zoom, a statement that fills in as you scroll, and the farm story scrolling sideways." },
  { href: "/demo/bento", name: "3. Bento", text: "Light and modular: the homepage as a grid of tiles mixing photographs, figures, programmes, people and news." },
];

export default function DemoIndex() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-20">
      <h1 className="text-[2.5rem] font-bold tracking-tight" style={{ fontFamily: '"Space Grotesk Variable", system-ui' }}>Homepage design demos</h1>
      <p className="mt-3 text-black/60">Three directions built with the same real content. Pick one and it becomes the design for the whole site.</p>
      <ul className="mt-10 space-y-4">
        {demos.map((d) => (
          <li key={d.href}>
            <Link href={d.href} className="block rounded-2xl border border-black/10 p-6 hover:border-black/30">
              <span className="text-[1.25rem] font-bold">{d.name}</span>
              <span className="mt-1 block text-black/60">{d.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
