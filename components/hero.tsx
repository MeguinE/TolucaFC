import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { getVenueNames, listEs } from "@/lib/venues";

function Facts({ sedes }: { sedes: string }) {
  const facts = [
    { label: "Edades", value: "4 a 17 años" },
    { label: "Sedes", value: sedes },
    { label: "Ingreso", value: "Visorías periódicas" },
  ];
  return (
    <dl className="mx-auto grid max-w-7xl grid-cols-3 gap-4 px-4 py-4 pr-20 sm:px-6 sm:pr-6 md:px-10">
      {facts.map((f) => (
        <div key={f.label} className="min-w-0">
          <dt className="text-xs text-white/70">{f.label}</dt>
          <dd className="mt-0.5 text-sm font-semibold sm:text-base">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Las sedes salen de la base de datos, así que al agregar una nueva se actualiza sola. */
async function VenueFacts() {
  const names = await getVenueNames();
  return <Facts sedes={names.length ? listEs(names) : "Región Altas Montañas"} />;
}

const delay = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });

export default function Hero() {
  return (
    <section className="relative isolate w-full overflow-hidden bg-ink text-white">
      <div className="grain relative flex min-h-[100svh] w-full flex-col justify-end">
        <Image
          src="/img/toluca-campeon.jpg"
          alt="Jugadores y cuerpo técnico de Toluca celebran el campeonato entre confeti"
          fill
          priority
          quality={85}
          sizes="100vw"
          className="kenburns -z-20 object-cover object-[65%_30%]"
        />
        {/* Capas de luz: legibilidad a la izquierda, calor rojo abajo */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/85 via-ink/30 to-transparent" />
        <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-ink/80 to-transparent" />
        <div className="absolute -bottom-40 -left-40 -z-10 h-[34rem] w-[34rem] rounded-full bg-rojo/40 blur-[120px]" />

        <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-32 sm:px-6 md:px-10">
          <h1 className="font-display font-extrabold uppercase leading-[0.86]">
            <span
              className="rise-in block text-[clamp(4rem,17vw,11rem)]"
              style={delay(0)}
            >
              Toluca
            </span>
            <span
              className="rise-in text-outline block text-[clamp(2.75rem,10.5vw,7rem)]"
              style={delay(120)}
            >
              Altas Montañas
            </span>
          </h1>

          <div
            className="rise-in line-grow mt-6 h-1 w-24 bg-rojo"
            style={delay(240)}
            aria-hidden
          />

          <p
            className="rise-in mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
            style={delay(300)}
          >
            Academia filial de Club Toluca para niños y jóvenes. Aquí se forma
            el carácter antes que el jugador.
          </p>

          <div
            className="rise-in mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={delay(420)}
          >
            <Link
              href="#registro"
              className="sweep relative inline-flex h-14 items-center justify-center gap-2 overflow-hidden rounded-md bg-rojo px-8 text-base font-semibold text-white shadow-[0_10px_30px_rgba(213,0,50,0.35)] transition-colors hover:bg-rojo-hover"
            >
              Registrar jugador
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
            <Link
              href="#training"
              className="inline-flex h-14 items-center justify-center rounded-md border border-white/30 bg-white/5 px-8 text-base font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              Ver horarios
            </Link>
          </div>
        </div>

        {/* Franja de datos */}
        <div
          className="rise-in border-t border-white/15 bg-ink/55 backdrop-blur-md"
          style={delay(560)}
        >
          <Suspense fallback={<Facts sedes="Región Altas Montañas" />}>
            <VenueFacts />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
