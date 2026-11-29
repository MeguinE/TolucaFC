import Image from "next/image";
import { cn } from "@/lib/utils";
import Reveal from "@/components/reveal";

const about = {
  headline: "Formación, identidad y mentalidad ganadora",
  description:
    "Somos una academia enfocada en el desarrollo integral: disciplina, respeto, trabajo en equipo y fútbol competitivo. Entrenamos para crecer dentro y fuera de la cancha, representando a nuestra región con orgullo.",
  items: [
    {
      title: "Misión",
      text: "Formar futbolistas y personas con disciplina, valores y mentalidad competitiva, impulsando el talento local con entrenamiento profesional y acompañamiento integral.",
    },
    {
      title: "Visión",
      text: "Ser una academia referente en la región por su metodología, resultados deportivos y formación humana, proyectando talento a niveles superiores.",
    },
    {
      title: "Nuestra historia",
      text: "Nacimos con el objetivo de brindar a niños y jóvenes un espacio serio de formación deportiva. Creemos en el esfuerzo diario y en la pasión que se construye con trabajo.",
    },
  ],
};

export default function AboutSection({ className }: { className?: string }) {
  return (
    <section
      id="about"
      className={cn("grain relative isolate w-full overflow-hidden text-white", className)}
    >
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(160deg,#8F0020_0%,#D50032_48%,#5E0016_100%)]" />
      <div className="absolute -right-32 -top-32 -z-10 h-[30rem] w-[30rem] rounded-full bg-white/10 blur-[110px]" />

      {/* Palabra gigante de fondo */}
      <p
        aria-hidden
        className="text-outline-soft pointer-events-none absolute -bottom-10 left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap font-display text-[clamp(8rem,28vw,24rem)] font-extrabold uppercase leading-none"
      >
        Toluca
      </p>

      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:px-10 md:py-32">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm lg:max-w-none">
              <div
                aria-hidden
                className="absolute -bottom-4 -left-4 h-full w-full rounded-[14px] border-2 border-white/40"
              />
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[14px] bg-ink shadow-[0_30px_60px_rgba(0,0,0,0.45)]">
                <Image
                  src="/img/Alexis-vega.jpg"
                  alt="Jugador de Toluca con cuernos de diablo rojo celebrando en la noche"
                  fill
                  sizes="(max-width: 1024px) 80vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal>
              <h2 className="font-display text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold uppercase leading-[0.92] text-balance">
                {about.headline}
              </h2>
              <p className="mt-6 max-w-prose text-base leading-relaxed text-white/90 sm:text-lg">
                {about.description}
              </p>
            </Reveal>

            <dl className="mt-10 divide-y divide-white/25 border-y border-white/25">
              {about.items.map((item, i) => (
                <Reveal
                  key={item.title}
                  delay={i * 90}
                  className="grid gap-2 py-6 sm:grid-cols-[10rem_1fr] sm:gap-8"
                >
                  <dt className="font-display text-3xl font-bold uppercase leading-none">
                    {item.title}
                  </dt>
                  <dd className="max-w-prose leading-relaxed text-white/90">
                    {item.text}
                  </dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
