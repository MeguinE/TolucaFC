"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { MapPin, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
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

export default function SedesAdmin() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [venues, setVenues] = useState<Venue[]>([]);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Venue | null>(null);
  const [toDelete, setToDelete] = useState<Venue | null>(null);
  const [form, setForm] = useState({ name: "", place: "" });
  const [formError, setFormError] = useState<{ name?: string; place?: string; db?: string }>({});

  const load = async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("venues")
      .select("id, name, place")
      .order("name");
    if (error) {
      setError("No se pudieron cargar las sedes.");
      setVenues([]);
    } else {
      setVenues((data ?? []) as Venue[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", place: "" });
    setFormError({});
    setOpen(true);
  };

  const openEdit = (v: Venue) => {
    setEditing(v);
    setForm({ name: v.name ?? "", place: v.place ?? "" });
    setFormError({});
    setOpen(true);
  };

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const errs: typeof formError = {};
    if (!form.name.trim()) errs.name = "Escribe el nombre de la sede.";
    if (!form.place.trim()) errs.place = "Escribe la ubicación.";
    setFormError(errs);
    if (errs.name || errs.place) return;

    setBusy(true);
    const payload = { name: form.name.trim(), place: form.place.trim() };
    const { error } = editing
      ? await supabase.from("venues").update(payload).eq("id", editing.id)
      : await supabase.from("venues").insert(payload);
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
    const { error } = await supabase.from("venues").delete().eq("id", toDelete.id);
    setBusy(false);
    setToDelete(null);
    if (error) setError("No se pudo eliminar la sede.");
    else await load();
  };

  return (
    <div className="space-y-5">
      <Toolbar description="Las sedes aparecen en el formulario de registro y en los horarios de la página.">
        <button onClick={load} disabled={loading || busy} className={btn}>
          <RefreshCw
            size={16}
            strokeWidth={1.75}
            className={loading ? "animate-spin motion-reduce:animate-none" : ""}
            aria-hidden
          />
          Refrescar
        </button>
        <button onClick={openCreate} disabled={loading || busy} className={btnPrimary}>
          <Plus size={16} strokeWidth={2} aria-hidden />
          Nueva sede
        </button>
      </Toolbar>

      {error ? <ErrorBanner message={error} onRetry={load} /> : null}

      {loading ? (
        <SkeletonRows rows={2} />
      ) : venues.length === 0 && !error ? (
        <EmptyState
          icon={<MapPin size={22} strokeWidth={1.75} aria-hidden />}
          title="Sin sedes"
          text="Agrega la primera sede para poder asignar horarios y recibir registros."
          action={
            <button onClick={openCreate} className={btnPrimary}>
              <Plus size={16} aria-hidden /> Nueva sede
            </button>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {venues.map((v) => (
            <li key={v.id} className={cn(surface, "flex items-start gap-4 p-5")}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rojo/20 text-rojo-claro">
                <MapPin size={20} strokeWidth={1.75} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="break-words font-display text-2xl font-bold uppercase leading-tight">
                  {v.name}
                </h3>
                <p className="mt-1 break-words text-sm text-white/75">
                  {v.place || "Sin ubicación"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(v)}
                  disabled={busy}
                  className={btnIcon}
                  aria-label={`Editar ${v.name}`}
                  title="Editar"
                >
                  <Pencil size={16} strokeWidth={1.75} aria-hidden />
                </button>
                <button
                  onClick={() => setToDelete(v)}
                  disabled={busy}
                  className={btnIconDanger}
                  aria-label={`Eliminar ${v.name}`}
                  title="Eliminar"
                >
                  <Trash2 size={16} strokeWidth={1.75} aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <Modal
          title={editing ? "Editar sede" : "Nueva sede"}
          onClose={() => setOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setOpen(false)} className={btn}>
                Cancelar
              </button>
              <button type="submit" form="form-sede" disabled={busy} className={btnPrimary}>
                {busy ? "Guardando…" : "Guardar"}
              </button>
            </>
          }
        >
          <form id="form-sede" onSubmit={save} noValidate className="space-y-4">
            <Field label="Nombre" error={formError.name}>
              {(p) => (
                <input
                  {...p}
                  value={form.name}
                  onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                  className={fieldClass}
                  placeholder="Ej. Río Blanco"
                  maxLength={80}
                />
              )}
            </Field>
            <Field label="Ubicación" error={formError.place} hint="Dirección o nombre del campo.">
              {(p) => (
                <input
                  {...p}
                  value={form.place}
                  onChange={(e) => setForm((s) => ({ ...s, place: e.target.value }))}
                  className={fieldClass}
                  placeholder="Ej. Unidad Deportiva Río Blanco"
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
          title="Eliminar sede"
          message={`Se eliminará "${toDelete.name}" y también los horarios que tenga asignados. Esta acción no se puede deshacer.`}
          busy={busy}
          onConfirm={remove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
