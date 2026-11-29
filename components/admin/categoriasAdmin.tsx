"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Pencil, Plus, RefreshCw, Tags, Trash2 } from "lucide-react";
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

type Category = {
  id: string;
  name: string;
  year_from: number;
  year_to: number;
  sort_order: number | null;
};

type FormErrors = { name?: string; years?: string; db?: string };

export default function CategoriasAdmin() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cats, setCats] = useState<Category[]>([]);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [formError, setFormError] = useState<FormErrors>({});

  const thisYear = new Date().getFullYear();
  const [form, setForm] = useState({
    name: "",
    year_from: String(thisYear),
    year_to: String(thisYear),
    sort_order: "",
  });

  const load = async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, year_from, year_to, sort_order")
      .order("sort_order", { ascending: true });
    if (error) {
      setError("No se pudieron cargar las categorías.");
      setCats([]);
    } else {
      setCats((data ?? []) as Category[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    const next =
      cats.reduce((m, c) => Math.max(m, c.sort_order ?? -1), -1) + 1;
    setForm({
      name: "",
      year_from: String(thisYear),
      year_to: String(thisYear),
      sort_order: String(next),
    });
    setFormError({});
    setOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({
      name: c.name ?? "",
      year_from: String(c.year_from),
      year_to: String(c.year_to),
      sort_order: c.sort_order != null ? String(c.sort_order) : "",
    });
    setFormError({});
    setOpen(true);
  };

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const from = Number(form.year_from);
    const to = Number(form.year_to);
    const errs: FormErrors = {};
    if (!form.name.trim()) errs.name = "Escribe el nombre de la categoría.";
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1950 || to < 1950)
      errs.years = "Escribe los años de nacimiento (cuatro dígitos).";
    else if (from > to) errs.years = "El año inicial no puede ser mayor que el final.";
    setFormError(errs);
    if (errs.name || errs.years) return;

    setBusy(true);
    const payload = {
      name: form.name.trim(),
      year_from: from,
      year_to: to,
      sort_order: form.sort_order !== "" ? Number(form.sort_order) : null,
    };
    const { error } = editing
      ? await supabase.from("categories").update(payload).eq("id", editing.id)
      : await supabase.from("categories").insert(payload);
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
    const { error } = await supabase.from("categories").delete().eq("id", toDelete.id);
    setBusy(false);
    setToDelete(null);
    if (error) setError("No se pudo eliminar la categoría.");
    else await load();
  };

  return (
    <div className="space-y-5">
      <Toolbar description="Cada jugador se ubica en la categoría que incluye su año de nacimiento. El orden define cómo se muestran en la página.">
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
          Nueva categoría
        </button>
      </Toolbar>

      {error ? <ErrorBanner message={error} onRetry={load} /> : null}

      {loading ? (
        <SkeletonRows rows={5} />
      ) : cats.length === 0 && !error ? (
        <EmptyState
          icon={<Tags size={22} strokeWidth={1.75} aria-hidden />}
          title="Sin categorías"
          text="Crea las categorías por año de nacimiento para que el formulario ubique a cada jugador."
          action={
            <button onClick={openCreate} className={btnPrimary}>
              <Plus size={16} aria-hidden /> Nueva categoría
            </button>
          }
        />
      ) : (
        <ol className={cn(surface, "divide-y divide-white/10 overflow-hidden")}>
          {cats.map((c) => (
            <li
              key={c.id}
              className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-white/[0.04] sm:px-5"
            >
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 font-display text-xl font-bold tabular-nums"
                title="Orden de aparición"
              >
                <span className="sr-only">Orden </span>
                {c.sort_order ?? "–"}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="break-words font-display text-2xl font-bold uppercase leading-none">
                  {c.name}
                </h3>
                <p className="mt-1 text-sm text-white/75">
                  Nacidos{" "}
                  <span className="inline-block rounded-full bg-rojo/20 px-2 py-0.5 font-medium tabular-nums text-white">
                    {c.year_from === c.year_to
                      ? c.year_from
                      : `${c.year_from} a ${c.year_to}`}
                  </span>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(c)}
                  disabled={busy}
                  className={btnIcon}
                  aria-label={`Editar ${c.name}`}
                  title="Editar"
                >
                  <Pencil size={16} strokeWidth={1.75} aria-hidden />
                </button>
                <button
                  onClick={() => setToDelete(c)}
                  disabled={busy}
                  className={btnIconDanger}
                  aria-label={`Eliminar ${c.name}`}
                  title="Eliminar"
                >
                  <Trash2 size={16} strokeWidth={1.75} aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      {open && (
        <Modal
          title={editing ? "Editar categoría" : "Nueva categoría"}
          onClose={() => setOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setOpen(false)} className={btn}>
                Cancelar
              </button>
              <button type="submit" form="form-categoria" disabled={busy} className={btnPrimary}>
                {busy ? "Guardando…" : "Guardar"}
              </button>
            </>
          }
        >
          <form id="form-categoria" onSubmit={save} noValidate className="space-y-4">
            <Field label="Nombre" error={formError.name}>
              {(p) => (
                <input
                  {...p}
                  value={form.name}
                  onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                  className={fieldClass}
                  placeholder="Ej. Pony"
                  maxLength={60}
                />
              )}
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Nacidos desde" error={formError.years}>
                {(p) => (
                  <input
                    {...p}
                    type="number"
                    inputMode="numeric"
                    value={form.year_from}
                    onChange={(e) => setForm((s) => ({ ...s, year_from: e.target.value }))}
                    className={cn(fieldClass, "tabular-nums")}
                  />
                )}
              </Field>
              <Field label="Nacidos hasta">
                {(p) => (
                  <input
                    {...p}
                    type="number"
                    inputMode="numeric"
                    value={form.year_to}
                    onChange={(e) => setForm((s) => ({ ...s, year_to: e.target.value }))}
                    className={cn(fieldClass, "tabular-nums")}
                  />
                )}
              </Field>
            </div>

            <Field label="Orden de aparición" hint="El número menor aparece primero en la página.">
              {(p) => (
                <input
                  {...p}
                  type="number"
                  inputMode="numeric"
                  value={form.sort_order}
                  onChange={(e) => setForm((s) => ({ ...s, sort_order: e.target.value }))}
                  className={cn(fieldClass, "tabular-nums")}
                />
              )}
            </Field>

            {formError.db ? <ErrorBanner message={formError.db} /> : null}
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Eliminar categoría"
          message={`Se eliminará "${toDelete.name}". Los horarios y registros ligados a esta categoría podrían verse afectados. Esta acción no se puede deshacer.`}
          busy={busy}
          onConfirm={remove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
