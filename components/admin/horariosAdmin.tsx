"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { CalendarDays, MapPin, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import {
  btn,
  btnIcon,
  btnIconDanger,
  btnPrimary,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Field,
  fieldClass,
  Modal,
  SkeletonRows,
  surface,
  Toolbar,
} from "@/components/admin/ui";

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
  category_id: string;
  venue_id: string;
  weekday: number; // 1-7
  start_time: string; // "16:00:00"
  end_time: string;
  is_optional: boolean;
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

function tToInput(t: string) {
  return (t ?? "").slice(0, 5); // 16:00
}
function inputToDb(t: string) {
  return t.length === 5 ? `${t}:00` : t; // 16:00:00
}
function to12h(t: string) {
  const [hh, mm] = (t ?? "").split(":");
  const h = Number(hh);
  if (Number.isNaN(h)) return t;
  return `${((h + 11) % 12) + 1}:${mm} ${h >= 12 ? "pm" : "am"}`;
}

type FormErrors = { category?: string; time?: string; db?: string };

export default function HorariosAdmin() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [venues, setVenues] = useState<Venue[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const [venueSel, setVenueSel] = useState<string>("");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [toDelete, setToDelete] = useState<Schedule | null>(null);
  const [formError, setFormError] = useState<FormErrors>({});

  const [form, setForm] = useState({
    category_id: "",
    weekday: 1,
    start_time: "16:00",
    end_time: "18:00",
    is_optional: false,
    note: "",
  });

  const load = async () => {
    setLoading(true);
    setError(null);

    const [vRes, cRes, sRes] = await Promise.all([
      supabase.from("venues").select("id, name, place").order("name"),
      supabase
        .from("categories")
        .select("id, name, year_from, year_to, sort_order")
        .order("sort_order", { ascending: true }),
      supabase
        .from("schedules")
        .select(
          "id, category_id, venue_id, weekday, start_time, end_time, is_optional, note"
        )
        .order("weekday", { ascending: true })
        .order("start_time", { ascending: true }),
    ]);

    if (vRes.error || cRes.error || sRes.error) {
      setError("No se pudieron cargar los horarios.");
      setVenues([]);
      setCategories([]);
      setSchedules([]);
      setLoading(false);
      return;
    }

    const v = (vRes.data ?? []) as Venue[];
    setVenues(v);
    setCategories((cRes.data ?? []) as Category[]);
    setSchedules((sRes.data ?? []) as Schedule[]);
    if (!venueSel && v.length) setVenueSel(v[0].id);

    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const venue = useMemo(
    () => venues.find((x) => x.id === venueSel) ?? null,
    [venues, venueSel]
  );

  const catById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const countByVenue = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of schedules) m.set(s.venue_id, (m.get(s.venue_id) ?? 0) + 1);
    return m;
  }, [schedules]);

  const grouped = useMemo(() => {
    const list = schedules.filter((s) => s.venue_id === venueSel);
    const map = new Map<string, Schedule[]>();
    for (const r of list) {
      const arr = map.get(r.category_id) ?? [];
      arr.push(r);
      map.set(r.category_id, arr);
    }
    const entries = Array.from(map.entries()).sort((a, b) => {
      const sa = catById.get(a[0])?.sort_order ?? 9999;
      const sb = catById.get(b[0])?.sort_order ?? 9999;
      return sa - sb;
    });
    return entries.map(([category_id, rows]) => ({
      category_id,
      rows: rows
        .slice()
        .sort(
          (x, y) =>
            x.weekday - y.weekday || x.start_time.localeCompare(y.start_time)
        ),
    }));
  }, [schedules, venueSel, catById]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      category_id: categories[0]?.id ?? "",
      weekday: 1,
      start_time: "16:00",
      end_time: "18:00",
      is_optional: false,
      note: "",
    });
    setFormError({});
    setOpen(true);
  };

  const openEdit = (r: Schedule) => {
    setEditing(r);
    setForm({
      category_id: r.category_id,
      weekday: r.weekday,
      start_time: tToInput(r.start_time),
      end_time: tToInput(r.end_time),
      is_optional: r.is_optional,
      note: r.note ?? "",
    });
    setFormError({});
    setOpen(true);
  };

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!venueSel) return;
    const errs: FormErrors = {};
    if (!form.category_id) errs.category = "Elige una categoría.";
    if (!form.start_time || !form.end_time)
      errs.time = "Define la hora de inicio y la de fin.";
    else if (form.end_time <= form.start_time)
      errs.time = "La hora de fin debe ser posterior a la de inicio.";
    setFormError(errs);
    if (errs.category || errs.time) return;

    setBusy(true);
    const payload = {
      venue_id: venueSel,
      category_id: form.category_id,
      weekday: Number(form.weekday),
      start_time: inputToDb(form.start_time),
      end_time: inputToDb(form.end_time),
      is_optional: !!form.is_optional,
      note: form.note.trim() ? form.note.trim() : null,
    };
    const { error } = editing
      ? await supabase.from("schedules").update(payload).eq("id", editing.id)
      : await supabase.from("schedules").insert(payload);
    if (error) {
      setFormError({ db: "No se pudo guardar. Intenta de nuevo." });
    } else {
      setOpen(false);
      await load();
    }
    setBusy(false);
  };

  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    const { error } = await supabase.from("schedules").delete().eq("id", toDelete.id);
    setBusy(false);
    setToDelete(null);
    if (error) setError("No se pudo eliminar el horario.");
    else await load();
  };

  const total = grouped.reduce((a, b) => a + b.rows.length, 0);

  return (
    <div className="space-y-5">
      <Toolbar description="Elige una sede y administra los días y horas de cada categoría. Es lo que ven las familias en la página.">
        <button onClick={load} disabled={loading || busy} className={btn}>
          <RefreshCw
            size={16}
            strokeWidth={1.75}
            className={loading ? "animate-spin motion-reduce:animate-none" : ""}
            aria-hidden
          />
          Refrescar
        </button>
        <button
          onClick={openCreate}
          disabled={loading || busy || !venueSel || categories.length === 0}
          className={btnPrimary}
        >
          <Plus size={16} strokeWidth={2} aria-hidden />
          Agregar día
        </button>
      </Toolbar>

      {error ? <ErrorBanner message={error} onRetry={load} /> : null}

      {venues.length > 0 && (
        <div>
          <div role="tablist" aria-label="Sede" className="flex flex-wrap gap-2">
            {venues.map((v) => {
              const active = v.id === venueSel;
              return (
                <button
                  key={v.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setVenueSel(v.id)}
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors",
                    active
                      ? "border-rojo bg-rojo text-white"
                      : "border-white/20 text-white/85 hover:bg-white/10"
                  )}
                >
                  <MapPin size={16} strokeWidth={1.75} aria-hidden />
                  <span className="break-words">{v.name}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 text-xs tabular-nums",
                      active ? "bg-white/20" : "bg-white/10"
                    )}
                  >
                    {countByVenue.get(v.id) ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
          {venue?.place ? (
            <p className="mt-3 text-sm text-white/75">{venue.place}</p>
          ) : null}
        </div>
      )}

      {loading ? (
        <SkeletonRows rows={3} />
      ) : venues.length === 0 && !error ? (
        <EmptyState
          icon={<MapPin size={22} strokeWidth={1.75} aria-hidden />}
          title="Primero crea una sede"
          text="Los horarios se asignan a una sede. Agrégala en la pestaña Sedes."
        />
      ) : grouped.length === 0 && !error ? (
        <EmptyState
          icon={<CalendarDays size={22} strokeWidth={1.75} aria-hidden />}
          title="Sin horarios en esta sede"
          text="Agrega los días y horas en que entrena cada categoría."
          action={
            categories.length > 0 ? (
              <button onClick={openCreate} className={btnPrimary}>
                <Plus size={16} aria-hidden /> Agregar día
              </button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-white/75" aria-live="polite">
            {total} {total === 1 ? "horario" : "horarios"} en {venue?.name}
          </p>
          <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {grouped.map((g) => {
              const cat = catById.get(g.category_id);
              return (
                <li key={g.category_id} className={cn(surface, "overflow-hidden")}>
                  <div className="flex items-baseline justify-between gap-3 border-b border-white/10 px-5 py-4">
                    <h3 className="break-words font-display text-3xl font-bold uppercase leading-none">
                      {cat?.name ?? "Categoría"}
                    </h3>
                    {cat ? (
                      <span className="shrink-0 text-sm tabular-nums text-white/75">
                        {cat.year_from === cat.year_to
                          ? cat.year_from
                          : `${cat.year_from}–${cat.year_to}`}
                      </span>
                    ) : null}
                  </div>
                  <ul className="divide-y divide-white/10">
                    {g.rows.map((r) => (
                      <li
                        key={r.id}
                        className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.04]"
                      >
                        <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-3">
                          <div className="font-semibold sm:w-24 sm:shrink-0">
                            {weekdayEs[r.weekday] ?? `Día ${r.weekday}`}
                          </div>
                          <div className="min-w-0">
                            <div className="whitespace-nowrap tabular-nums text-white/90">
                              {to12h(r.start_time)} a {to12h(r.end_time)}
                            </div>
                            {r.note ? (
                              <div className="break-words text-sm text-white/70">{r.note}</div>
                            ) : null}
                          </div>
                        </div>
                        {r.is_optional ? (
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium">
                            Opcional
                          </span>
                        ) : null}
                        <button
                          onClick={() => openEdit(r)}
                          disabled={busy}
                          className={btnIcon}
                          aria-label={`Editar ${weekdayEs[r.weekday]} de ${cat?.name ?? "la categoría"}`}
                          title="Editar"
                        >
                          <Pencil size={16} strokeWidth={1.75} aria-hidden />
                        </button>
                        <button
                          onClick={() => setToDelete(r)}
                          disabled={busy}
                          className={btnIconDanger}
                          aria-label={`Eliminar ${weekdayEs[r.weekday]} de ${cat?.name ?? "la categoría"}`}
                          title="Eliminar"
                        >
                          <Trash2 size={16} strokeWidth={1.75} aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {open && (
        <Modal
          title={editing ? "Editar horario" : "Agregar horario"}
          onClose={() => setOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setOpen(false)} className={btn}>
                Cancelar
              </button>
              <button type="submit" form="form-horario" disabled={busy} className={btnPrimary}>
                {busy ? "Guardando…" : "Guardar"}
              </button>
            </>
          }
        >
          <form id="form-horario" onSubmit={save} noValidate className="space-y-4">
            <p className="text-sm text-white/75">
              Sede: <b className="font-semibold text-white">{venue?.name}</b>
            </p>

            <Field label="Categoría" error={formError.category}>
              {(p) => (
                <select
                  {...p}
                  value={form.category_id}
                  onChange={(e) => setForm((s) => ({ ...s, category_id: e.target.value }))}
                  className={fieldClass}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.year_from}–{c.year_to})
                    </option>
                  ))}
                </select>
              )}
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="Día">
                {(p) => (
                  <select
                    {...p}
                    value={form.weekday}
                    onChange={(e) => setForm((s) => ({ ...s, weekday: Number(e.target.value) }))}
                    className={fieldClass}
                  >
                    {Object.keys(weekdayEs).map((k) => (
                      <option key={k} value={k}>
                        {weekdayEs[Number(k)]}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Inicio" error={formError.time}>
                {(p) => (
                  <input
                    {...p}
                    type="time"
                    value={form.start_time}
                    onChange={(e) => setForm((s) => ({ ...s, start_time: e.target.value }))}
                    className={cn(fieldClass, "tabular-nums")}
                  />
                )}
              </Field>
              <Field label="Fin">
                {(p) => (
                  <input
                    {...p}
                    type="time"
                    value={form.end_time}
                    onChange={(e) => setForm((s) => ({ ...s, end_time: e.target.value }))}
                    className={cn(fieldClass, "tabular-nums")}
                  />
                )}
              </Field>
            </div>

            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={form.is_optional}
                onChange={(e) => setForm((s) => ({ ...s, is_optional: e.target.checked }))}
                className="h-5 w-5 accent-[#D50032]"
              />
              Marcar como opcional
            </label>

            <Field label="Nota (opcional)">
              {(p) => (
                <input
                  {...p}
                  value={form.note}
                  onChange={(e) => setForm((s) => ({ ...s, note: e.target.value }))}
                  className={fieldClass}
                  placeholder="Ej. Tercer día según la categoría"
                  maxLength={160}
                />
              )}
            </Field>

            {formError.db ? <ErrorBanner message={formError.db} /> : null}
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Eliminar horario"
          message={`Se eliminará el horario del ${weekdayEs[toDelete.weekday] ?? "día"} de ${
            catById.get(toDelete.category_id)?.name ?? "la categoría"
          }. Esta acción no se puede deshacer.`}
          busy={busy}
          onConfirm={remove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
