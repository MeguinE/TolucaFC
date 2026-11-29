import { createClient } from "@supabase/supabase-js";
import Image from "next/image";
import { cn } from "@/lib/utils";

type Venue = { id: string; name: string; place: string | null };

type Category = {
  id: string;
  name: string;
  year_from: number;
  year_to: number;
  sort_order: number | null;
};

type Schedule = {
  id: string;
  venue_id: string;
  category_id: string;
  weekday: number; // 1-7
  start_time: string; // "16:00:00"
  end_time: string;
  note: string | null;
};

const weekdayEs: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
  7: "Domingo",
};

function fmtTimeTo12h(t: string) {
  const [hh, mm] = t.split(":");
  const h = Number(hh);
  const h12 = ((h + 11) % 12) + 1;
  const suffix = h >= 12 ? "pm" : "am";
  return `${h12}:${mm} ${suffix}`;
}

function fmtRange(start: string, end: string) {
  // "4:00 a 6:00 pm"
  return `${fmtTimeTo12h(start)} a ${fmtTimeTo12h(end)}`;
}

const categoryBg: Record<string, string> = {
  "Dientes de Leche": "/img/categories/dientes.jpg",
  Chupón: "/img/categories/chupon.jpg",
  Biberón: "/img/categories/biberon.jpg",
  Pony: "/img/categories/pony.jpg",
  Infantil: "/img/categories/infantil.jpg",
  Intermedia: "/img/categories/intermedia.jpg",
  Juvenil: "/img/categories/juvenil.jpg",
};



// Orden “bonito” de sedes (opcional)
const venueOrder = ["Río Blanco", "Jalapilla"];

export default async function TrainingSection({
  className,
}: {
  className?: string;
}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anon) {
    console.error("TrainingSection: faltan variables de entorno de Supabase");
    return <Unavailable />;
  }

  const supabase = createClient(url, anon, { auth: { persistSession: false } });

  const [
    { data: venues, error: venuesError },
    { data: categories, error: catError },
    { data: schedules, error: schError },
  ] = await Promise.all([
    supabase.from("venues").select("id, name, place").order("name"),
    supabase
      .from("categories")
      .select("id, name, year_from, year_to, sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("schedules")
      .select("id, venue_id, category_id, weekday, start_time, end_time, note")
      .order("weekday", { ascending: true })
      .order("start_time", { ascending: true }),
  ]);

  if (venuesError || catError || schError) {
    console.error("TrainingSection: error consultando Supabase", {
      venuesError: venuesError?.message,
      catError: catError?.message,
      schError: schError?.message,
    });
    return <Unavailable />;
  }

  const v = (venues ?? []) as Venue[];
  const c = (categories ?? []) as Category[];
  const s = (schedules ?? []) as Schedule[];

  const venueById = new Map<string, Venue>(v.map((x) => [x.id, x]));

  const schedulesByCategory = new Map<string, Schedule[]>();
  for (const row of s) {
    const arr = schedulesByCategory.get(row.category_id) ?? [];
    arr.push(row);
    schedulesByCategory.set(row.category_id, arr);
  }

  const sortVenuesNice = (aId: string, bId: string) => {
    const a = venueById.get(aId)?.name ?? "";
    const b = venueById.get(bId)?.name ?? "";
    const ia = venueOrder.indexOf(a);
    const ib = venueOrder.indexOf(b);
    if (ia !== -1 || ib !== -1)
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return a.localeCompare(b, "es");
  };

  return (
    <section id="training" className={cn("w-full bg-ink text-white", className)}>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:px-10 md:py-28">
        <div className="max-w-3xl">
          <h2 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-bold uppercase leading-[0.95] text-balance">
            Categorías y horarios
          </h2>
          <p className="mt-5 max-w-prose text-base text-white/75 sm:text-lg">
            Cada jugador entra a la categoría de su año de nacimiento. Entrenamos
            en Río Blanco y en Jalapilla.
          </p>
        </div>

        {c.length === 0 ? (
          <p className="mt-12 max-w-prose text-white/75">
            Estamos preparando los horarios. Escríbenos por WhatsApp y te
            decimos cuándo entrena cada categoría.
          </p>
        ) : null}

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {c.map((cat) => {
            const rows = schedulesByCategory.get(cat.id) ?? [];

            const byVenue = new Map<string, Schedule[]>();
            for (const r of rows) {
              const arr = byVenue.get(r.venue_id) ?? [];
              arr.push(r);
              byVenue.set(r.venue_id, arr);
            }

            const venueIds = Array.from(byVenue.keys()).sort(sortVenuesNice);
            for (const vid of venueIds) {
              byVenue
                .get(vid)!
                .sort(
                  (a, b) =>
                    a.weekday - b.weekday ||
                    a.start_time.localeCompare(b.start_time)
                );
            }

            const bg = categoryBg[cat.name];
            const years =
              cat.year_from === cat.year_to
                ? `${cat.year_from}`
                : `${Math.min(cat.year_from, cat.year_to)} a ${Math.max(
                    cat.year_from,
                    cat.year_to
                  )}`;

            return (
              <article
                key={cat.id}
                className="flex flex-col overflow-hidden rounded-[10px] border border-white/10 bg-ink-2"
              >
                <div className="relative flex min-h-36 w-full items-end border-b border-white/10">
                  {bg ? (
                    <>
                      <Image
                        src={bg}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink/50 to-ink/10" />
                    </>
                  ) : null}
                  <div className="relative w-full p-5 pt-16">
                    <h3 className="break-words font-display text-3xl font-bold uppercase leading-none">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-sm text-white/80">Nacidos {years}</p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-5 p-5">
                  {venueIds.length === 0 ? (
                    <p className="text-sm text-white/70">
                      Horarios por confirmar. Pregunta por WhatsApp.
                    </p>
                  ) : (
                    venueIds.map((vid) => {
                      const venue = venueById.get(vid);
                      const list = byVenue.get(vid) ?? [];
                      const note = list.find((x) => x.note)?.note;

                      return (
                        <div key={vid}>
                          <h4 className="text-base font-semibold text-white">
                            {venue?.name ?? "Sede"}
                          </h4>
                          {venue?.place ? (
                            <p className="text-sm text-white/70">{venue.place}</p>
                          ) : null}

                          <ul className="mt-2 divide-y divide-white/10 border-t border-white/10 text-sm">
                            {list.map((r) => (
                              <li
                                key={r.id}
                                className="flex items-baseline justify-between gap-3 py-2"
                              >
                                <span className="font-medium">
                                  {weekdayEs[r.weekday] ?? `Día ${r.weekday}`}
                                </span>
                                <span className="tabular-nums text-white/80">
                                  {fmtRange(r.start_time, r.end_time)}
                                </span>
                              </li>
                            ))}
                          </ul>
                          {note ? (
                            <p className="mt-2 text-sm text-white/70">{note}</p>
                          ) : null}
                        </div>
                      );
                    })
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Unavailable() {
  return (
    <section id="training" className="w-full bg-ink text-white">
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h2 className="font-display text-4xl font-bold uppercase">
          Categorías y horarios
        </h2>
        <p className="mt-4 text-white/75">
          No pudimos cargar los horarios en este momento. Intenta de nuevo en unos
          minutos o escríbenos por WhatsApp.
        </p>
      </div>
    </section>
  );
}
