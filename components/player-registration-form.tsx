"use client";

import * as React from "react";
import { Check, ChevronDown, CircleAlert, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Reveal from "@/components/reveal";
import { niceVenueName } from "@/lib/venues";

type Venue = { id: string; name: string; place: string | null };
type Category = {
  id: string;
  name: string;
  year_from: number;
  year_to: number;
  sort_order: number | null;
};

type FieldName = "fullName" | "birthDate" | "phone" | "venueId";
type Errors = Partial<Record<FieldName | "form", string>>;

/** Año de una fecha "AAAA-MM-DD" sin pasar por Date (evita el desfase de zona horaria). */
function yearOf(isoDate: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  return m ? Number(m[1]) : null;
}

function findCategory(birthYear: number, cats: Category[]) {
  return cats.find((c) => {
    const min = Math.min(c.year_from, c.year_to);
    const max = Math.max(c.year_from, c.year_to);
    return birthYear >= min && birthYear <= max;
  });
}

function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("52")) return digits.slice(2);
  return digits;
}

function todayISO() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

const field =
  "block h-12 w-full rounded-lg border border-white/20 bg-ink/70 px-3.5 text-base text-white " +
  "placeholder:text-white/55 transition-[border-color,box-shadow] duration-200 " +
  "focus-visible:border-rojo-claro focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rojo-claro " +
  "disabled:opacity-60 aria-[invalid=true]:border-rojo-claro";

const steps = [
  "Escribes los datos del jugador. Te ubicamos en su categoría con el año de nacimiento.",
  "Te escribimos por WhatsApp para confirmar sede y horario.",
  "Recibes las indicaciones para el primer entrenamiento.",
];

export default function PlayerRegistrationForm({
  className,
}: {
  className?: string;
}) {
  const [venues, setVenues] = React.useState<Venue[]>([]);
  const [cats, setCats] = React.useState<Category[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(false);

  const [fullName, setFullName] = React.useState("");
  const [birthDate, setBirthDate] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [venueId, setVenueId] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors>({});
  const [done, setDone] = React.useState<{
    name: string;
    category: string;
    venue: string;
  } | null>(null);

  const doneRef = React.useRef<HTMLHeadingElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const supabase = createClient();
      const [vRes, cRes] = await Promise.all([
        supabase
          .from("venues")
          .select("id, name, place")
          .order("name", { ascending: true }),
        supabase
          .from("categories")
          .select("id, name, year_from, year_to, sort_order")
          .order("sort_order", { ascending: true }),
      ]);
      if (vRes.error || cRes.error) throw new Error("load");
      setVenues((vRes.data ?? []) as Venue[]);
      setCats((cRes.data ?? []) as Category[]);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  React.useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  const birthYear = birthDate ? yearOf(birthDate) : null;
  const category = birthYear ? findCategory(birthYear, cats) : undefined;

  const clear = (name: FieldName) =>
    setErrors((e) => (e[name] || e.form ? { ...e, [name]: undefined, form: undefined } : e));

  const validate = (): Errors => {
    const e: Errors = {};
    if (!fullName.trim()) e.fullName = "Escribe el nombre completo del jugador.";
    if (!birthDate || birthYear === null)
      e.birthDate = "Elige la fecha de nacimiento.";
    else if (birthDate > todayISO())
      e.birthDate = "La fecha no puede ser futura.";
    else if (!category)
      e.birthDate =
        "No hay una categoría para ese año de nacimiento. Revisa la fecha o escríbenos por WhatsApp.";
    if (!venueId) e.venueId = "Elige la sede donde entrenará.";
    if (normalizePhone(phone).length !== 10)
      e.phone = "Escribe los 10 dígitos del celular, sin espacios.";
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (submitting) return;

    const found = validate();
    setErrors(found);
    const first = (["fullName", "birthDate", "phone", "venueId"] as FieldName[]).find(
      (k) => found[k]
    );
    if (first) {
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${first}"]`)
        ?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/player-registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          birth_date: birthDate,
          phone: normalizePhone(phone),
          venue_id: venueId,
          category_id: category!.id,
        }),
      });

      if (!res.ok) {
        let msg = "No pudimos enviar el registro. Intenta de nuevo en un momento.";
        try {
          const j = (await res.json()) as { error?: string };
          if (res.status === 400 && j.error) msg = j.error;
        } catch {
          /* respuesta sin JSON */
        }
        setErrors({ form: msg });
        return;
      }

      setDone({
        name: fullName.trim(),
        category: category!.name,
        venue: niceVenueName(venues.find((v) => v.id === venueId)?.name ?? ""),
      });
      setFullName("");
      setBirthDate("");
      setPhone("");
      setVenueId("");
      setErrors({});
    } catch {
      setErrors({
        form: "No hay conexión. Revisa tu internet e intenta de nuevo.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const phoneDigits = normalizePhone(phone).length;

  return (
    <section
      id="registro"
      className={cn("grain relative isolate w-full overflow-hidden text-white", className)}
    >
      <Image
        src="/img/toluca-hero.jpg"
        alt=""
        fill
        sizes="100vw"
        className="-z-30 object-cover"
      />
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-[#5E0016] via-ink/95 to-ink" />
      <div className="absolute -right-40 bottom-0 -z-10 h-[30rem] w-[30rem] rounded-full bg-rojo/30 blur-[130px]" />
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:px-10 md:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <h2 className="font-display text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold uppercase leading-[0.92]">
              Registro
              <br />
              <span className="text-outline">del jugador</span>
            </h2>
            <p className="mt-6 max-w-prose text-base text-white/80 sm:text-lg">
              Con la fecha de nacimiento sabemos en qué
              categoría entrena.
            </p>

            <ol className="mt-10 space-y-6">
              {steps.map((text, i) => (
                <li key={text} className="flex gap-4">
                  <span
                    aria-hidden
                    className="w-9 shrink-0 font-display text-6xl font-extrabold leading-[0.8] text-rojo-claro"
                  >
                    {i + 1}
                  </span>
                  <p className="max-w-sm pt-1 leading-relaxed text-white/90">{text}</p>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-7">
            <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-8">
              {loading ? (
                <div
                  className="flex items-center gap-3 py-10 text-white/75"
                  role="status"
                >
                  <Loader2 className="animate-spin" size={18} aria-hidden />
                  Cargando sedes y categorías…
                </div>
              ) : loadError ? (
                <div role="alert" className="py-6">
                  <p className="font-semibold">No pudimos cargar el formulario.</p>
                  <p className="mt-1 text-white/75">
                    Revisa tu conexión e intenta de nuevo.
                  </p>
                  <button
                    type="button"
                    onClick={load}
                    className="mt-4 inline-flex h-11 items-center rounded-md border border-white/30 px-5 text-sm font-semibold transition-colors hover:bg-white/10"
                  >
                    Reintentar
                  </button>
                </div>
              ) : venues.length === 0 || cats.length === 0 ? (
                <div className="py-6" role="status">
                  <p className="font-semibold">El registro no está disponible por ahora.</p>
                  <p className="mt-1 text-white/75">
                    Escríbenos por WhatsApp y te ayudamos a registrar al jugador.
                  </p>
                </div>
              ) : done ? (
                <div className="py-4">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-[#1E7A46] text-white pop-in">
                    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path className="draw-check" d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </div>
                  <h3
                    ref={doneRef}
                    tabIndex={-1}
                    className="mt-5 font-display text-4xl font-bold uppercase leading-none outline-none"
                  >
                    Registro enviado
                  </h3>
                  <p className="mt-3 max-w-prose leading-relaxed">
                    Recibimos los datos de{" "}
                    <strong className="break-words font-semibold">{done.name}</strong>
                    {done.category ? (
                      <>
                        , categoría <strong className="font-semibold">{done.category}</strong>
                      </>
                    ) : null}
                    {done.venue ? (
                      <>
                        , sede <strong className="font-semibold">{done.venue}</strong>
                      </>
                    ) : null}
                    . Te escribimos por WhatsApp para confirmar el horario.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDone(null)}
                    className="mt-6 inline-flex h-12 items-center rounded-md border border-white/30 px-5 text-sm font-semibold transition-colors hover:bg-white/10"
                  >
                    Registrar a otro jugador
                  </button>
                </div>
              ) : (
                <form ref={formRef} onSubmit={submit} noValidate className="space-y-6">
                  <div>
                    <label htmlFor="fullName" className="mb-2 block text-sm font-semibold">
                      Nombre completo del jugador
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clear("fullName");
                      }}
                      autoComplete="name"
                      maxLength={120}
                      placeholder="Ej. Juan Pérez García"
                      aria-invalid={!!errors.fullName}
                      aria-describedby={errors.fullName ? "err-fullName" : undefined}
                      className={field}
                    />
                    <FieldError id="err-fullName" msg={errors.fullName} />
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="birthDate" className="mb-2 block text-sm font-semibold">
                        Fecha de nacimiento
                      </label>
                      <input
                        id="birthDate"
                        name="birthDate"
                        type="date"
                        value={birthDate}
                        min="2000-01-01"
                        max={todayISO()}
                        onChange={(e) => {
                          setBirthDate(e.target.value);
                          clear("birthDate");
                        }}
                        autoComplete="bday"
                        aria-invalid={!!errors.birthDate}
                        aria-describedby={
                          errors.birthDate ? "err-birthDate" : "hint-category"
                        }
                        className={field}
                      />
                      <FieldError id="err-birthDate" msg={errors.birthDate} />
                      <div
                        id="hint-category"
                        aria-live="polite"
                        className="mt-2 min-h-[1.75rem]"
                      >
                        {birthYear && category ? (
                          <span
                            key={category.id}
                            className="pop-in inline-flex items-center gap-2 rounded-full bg-rojo px-3 py-1 text-sm font-semibold text-white"
                          >
                            <Check size={14} strokeWidth={2.5} aria-hidden />
                            Categoría {category.name}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="phone" className="mb-2 block text-sm font-semibold">
                        Celular (WhatsApp)
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        value={phone}
                        maxLength={16}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          clear("phone");
                        }}
                        onBlur={() => setPhone((p) => normalizePhone(p))}
                        placeholder="10 dígitos"
                        aria-invalid={!!errors.phone}
                        aria-describedby={errors.phone ? "err-phone" : "hint-phone"}
                        className={cn(field, "tabular-nums")}
                      />
                      <FieldError id="err-phone" msg={errors.phone} />
                      {!errors.phone && (
                        <p id="hint-phone" className="mt-2 text-sm text-white/75 tabular-nums">
                          {phoneDigits} de 10 dígitos
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="venueId" className="mb-2 block text-sm font-semibold">
                      Sede
                    </label>
                    <div className="relative">
                      <select
                        id="venueId"
                        name="venueId"
                        value={venueId}
                        onChange={(e) => {
                          setVenueId(e.target.value);
                          clear("venueId");
                        }}
                        aria-invalid={!!errors.venueId}
                        aria-describedby={errors.venueId ? "err-venueId" : undefined}
                        className={cn(field, "appearance-none truncate pr-10")}
                      >
                        <option value="">Elige una sede</option>
                        {venues.map((v) => (
                          <option key={v.id} value={v.id}>
                            {niceVenueName(v.name)}
                            {v.place ? `, ${v.place}` : ""}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden
                        size={18}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/75"
                      />
                    </div>
                    <FieldError id="err-venueId" msg={errors.venueId} />
                  </div>

                  {errors.form ? (
                    <div
                      role="alert"
                      className="flex gap-3 rounded-md border border-rojo-claro/50 bg-rojo/15 p-3 text-sm text-rojo-claro"
                    >
                      <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
                      <p>{errors.form}</p>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="sweep relative inline-flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-rojo px-6 text-base font-semibold text-white shadow-[0_10px_30px_rgba(213,0,50,0.35)] transition-colors hover:bg-rojo-hover disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="animate-spin" size={18} aria-hidden />
                        Enviando…
                      </>
                    ) : (
                      "Registrar jugador"
                    )}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} role="alert" className="mt-2 flex gap-2 text-sm text-rojo-claro">
      <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />
      <span>{msg}</span>
    </p>
  );
}
