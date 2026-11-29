import Image from "next/image";
import { cn } from "@/lib/utils";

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
  values: [
    "Disciplina",
    "Respeto",
    "Trabajo en equipo",
    "Compromiso",
    "Humildad",
    "Identidad",
  ],
};

export default function AboutSection({ className }: { className?: string }) {
  return (
    <section id="about" className={cn("w-full bg-paper text-foreground", className)}>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:px-10 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-bold uppercase leading-[0.95] text-balance">
              {about.headline}
            </h2>
            <p className="mt-6 max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg">
              {about.description}
            </p>
            <div className="relative mt-10 aspect-[4/3] w-full overflow-hidden rounded-[10px]">
              <Image
                src="/img/toluca-stadium.jpg"
                alt="Tribunas rojas y cancha del estadio del Club Toluca"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <dl className="divide-y divide-border border-y border-border lg:col-span-7 lg:self-start">
            {about.items.map((item) => (
              <div
                key={item.title}
                className="grid gap-2 py-7 sm:grid-cols-[10rem_1fr] sm:gap-8"
              >
                <dt className="font-display text-2xl font-bold uppercase text-rojo-texto">
                  {item.title}
                </dt>
                <dd className="max-w-prose leading-relaxed">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Valores */}
      <div className="bg-rojo text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:px-10 md:py-12">
          <h3 className="sr-only">Valores</h3>
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-3 md:justify-between">
            {about.values.map((v) => (
              <li
                key={v}
                className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl"
              >
                {v}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
