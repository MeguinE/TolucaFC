import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative isolate w-full overflow-hidden bg-ink text-white">
      <div className="relative flex min-h-[100svh] w-full items-end">
        <Image
          src="/img/toluca-campeon.jpg"
          alt="Jugadores y cuerpo técnico de Toluca celebran el campeonato entre confeti"
          fill
          priority
          quality={85}
          sizes="100vw"
          className="-z-10 object-cover object-[65%_30%]"
        />
        {/* Velo para que el texto se lea sin tapar la foto */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
        <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-ink/85 to-transparent" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/80 via-ink/20 to-transparent" />

        <div className="mx-auto w-full max-w-7xl px-4 pb-14 pt-32 sm:px-6 sm:pb-20 md:px-10">
          <h1
            className="rise-in font-display text-[clamp(3.25rem,12vw,6rem)] font-extrabold uppercase leading-[0.92]"
            style={{ ["--delay" as string]: "0ms" }}
          >
            Toluca
            <br />
            Altas Montañas
          </h1>

          <p
            className="rise-in mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
            style={{ ["--delay" as string]: "80ms" }}
          >
            Academia filial de Club Toluca para niños y jóvenes de 4 a 17 años.
            Entrenamos en Río Blanco y Jalapilla.
          </p>

          <div
            className="rise-in mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6"
            style={{ ["--delay" as string]: "160ms" }}
          >
            <Link
              href="#registro"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-rojo px-7 text-base font-semibold text-white transition-colors hover:bg-rojo-hover"
            >
              Solicitar prueba
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
            </Link>
            <Link
              href="#training"
              className="inline-flex h-12 items-center justify-center text-base font-medium text-white underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white"
            >
              Ver horarios
            </Link>
          </div>

          <p
            className="rise-in mt-10 pr-16 text-sm text-white/70"
            style={{ ["--delay" as string]: "240ms" }}
          >
            Visorías periódicas. Disciplina hoy, victoria mañana.
          </p>
        </div>
      </div>
    </section>
  );
}
