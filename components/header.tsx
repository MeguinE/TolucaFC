"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";

const links = [
  { href: "#about", label: "Nosotros", id: "about" },
  { href: "#training", label: "Horarios", id: "training" },
  { href: "#registro", label: "Registro", id: "registro" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sección activa
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    links.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: "-40% 0px -55% 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // Menú móvil: Escape cierra, el foco entra y vuelve, el fondo no se desplaza
  useEffect(() => {
    if (!open) return;
    const trigger = openRef.current;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300",
          scrolled || open
            ? "border-b border-white/10 bg-ink/80 backdrop-blur-md"
            : "bg-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:px-10">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-3 text-white"
            aria-label="Toluca Altas Montañas, inicio"
          >
            <Image
              src="/img/toluca-logo.png"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
            <span className="hidden font-display text-xl font-bold uppercase leading-none tracking-wide sm:block">
              Toluca Altas Montañas
            </span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={activeSection === l.id ? "location" : undefined}
                className={cn(
                  "rounded-md px-4 py-2.5 text-sm font-medium transition-colors",
                  activeSection === l.id
                    ? "text-white underline decoration-rojo-claro decoration-2 underline-offset-8"
                    : "text-white/75 hover:text-white"
                )}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="#registro"
              className="sweep relative ml-3 inline-flex h-10 items-center overflow-hidden rounded-md bg-rojo px-5 text-sm font-semibold text-white transition-colors hover:bg-rojo-hover"
            >
              Registrar jugador
            </Link>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <Link
              href="#registro"
              className="inline-flex h-11 items-center rounded-md bg-rojo px-4 text-sm font-semibold text-white transition-colors hover:bg-rojo-hover"
            >
              Registro
            </Link>
            <button
              ref={openRef}
              className="grid h-11 w-11 place-items-center rounded-md border border-white/20 text-white transition-colors hover:bg-white/10"
              onClick={() => setOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={open}
              aria-controls="menu-movil"
            >
              <Menu size={20} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          id="menu-movil"
          role="dialog"
          aria-modal="true"
          aria-label="Menú"
          className="fixed inset-0 z-[60] md:hidden"
        >
          <div className="absolute inset-0 bg-black/70" onClick={close} />
          <div className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col border-l border-white/10 bg-ink">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <span className="font-display text-xl font-bold uppercase tracking-wide text-white">
                Menú
              </span>
              <button
                ref={closeRef}
                onClick={close}
                className="grid h-11 w-11 place-items-center rounded-md border border-white/20 text-white transition-colors hover:bg-white/10"
                aria-label="Cerrar menú"
              >
                <X size={20} strokeWidth={1.75} />
              </button>
            </div>

            <nav aria-label="Secciones" className="flex flex-col p-3">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={close}
                  className={cn(
                    "flex h-12 items-center rounded-md px-4 text-base font-medium transition-colors",
                    activeSection === l.id
                      ? "bg-white/10 text-white"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto border-t border-white/10 p-4">
              <Link
                href="/auth/login"
                onClick={close}
                className="flex h-11 items-center px-1 text-sm text-white/70 underline underline-offset-4 hover:text-white"
              >
                Acceso administrador
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
