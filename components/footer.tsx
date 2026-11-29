import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react";

const nav = [
  { href: "#about", label: "Nosotros" },
  { href: "#training", label: "Categorías y horarios" },
  { href: "#registro", label: "Registro" },
];

const iconProps = { size: 18, strokeWidth: 1.75, "aria-hidden": true } as const;

export default function Footer() {
  return (
    <footer className="relative isolate w-full overflow-hidden bg-ink text-white">
      <div className="h-1 w-full bg-rojo" aria-hidden />
      <p
        aria-hidden
        className="text-outline-soft pointer-events-none select-none whitespace-nowrap text-center font-display text-[clamp(4rem,15.5vw,14rem)] font-extrabold uppercase leading-[0.9] pt-10"
      >
        Altas Montañas
      </p>
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 md:px-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <Image
                src="/img/toluca-logo.png"
                alt=""
                width={44}
                height={44}
                className="h-11 w-11 object-contain"
              />
              <p className="font-display text-2xl font-bold uppercase leading-none">
                Toluca Altas Montañas
              </p>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              Academia filial de Club Toluca. Formación, disciplina y pasión por
              el deporte, dentro y fuera de la cancha.
            </p>
          </div>

          <nav aria-label="Pie de página" className="md:col-span-2">
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-white">
              Secciones
            </h2>
            <ul className="mt-3 space-y-1 text-sm text-white/75">
              {nav.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-11 items-center transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/auth/login"
                  className="inline-flex min-h-11 items-center underline underline-offset-4 transition-colors hover:text-white"
                >
                  Acceso administrador
                </Link>
              </li>
            </ul>
          </nav>

          <div className="md:col-span-5">
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-white">
              Contacto
            </h2>
            <ul className="mt-3 space-y-1 text-sm text-white/75">
              <li className="flex min-h-11 items-center gap-3">
                <MapPin {...iconProps} /> Orizaba, Veracruz
              </li>
              <li>
                <a
                  href="tel:+522721434901"
                  className="flex min-h-11 items-center gap-3 transition-colors hover:text-white"
                >
                  <Phone {...iconProps} /> +52 272 143 4901
                </a>
              </li>
              <li>
                <a
                  href="mailto:maef22@hotmail.com"
                  className="flex min-h-11 items-center gap-3 break-all transition-colors hover:text-white"
                >
                  <Mail {...iconProps} /> maef22@hotmail.com
                </a>
              </li>
            </ul>
            <p className="mt-2 text-sm text-white/70">
              Horario de atención: lunes a viernes, 9:00 a 18:00.
            </p>

            <div className="mt-5 flex gap-3">
              <a
                href="https://www.facebook.com/profile.php?id=100063583780613&locale=es_LA"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook (se abre en una pestaña nueva)"
                className="grid h-11 w-11 place-items-center rounded-md border border-white/20 transition-colors hover:bg-rojo"
              >
                <Facebook {...iconProps} />
              </a>
              <a
                href="https://www.instagram.com/academia_toluca_altas_mont/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram (se abre en una pestaña nueva)"
                className="grid h-11 w-11 place-items-center rounded-md border border-white/20 transition-colors hover:bg-rojo"
              >
                <Instagram {...iconProps} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-white/15 pt-6 text-sm text-white/70 md:flex-row md:items-center">
          <p>© 2025 Toluca Altas Montañas. Todos los derechos reservados.</p>
          <p>
            Desarrollado por{" "}
            <a
              href="https://www.facebook.com/meguin3?locale=es_LA"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-white underline underline-offset-4"
            >
              Guillermo Díaz Ramos
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
