"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import HorariosAdmin from "@/components/admin/horariosAdmin";
import SedesAdmin from "@/components/admin/sedesAdmin";
import CategoriasAdmin from "@/components/admin/categoriasAdmin";
import {
  Users,
  MapPin,
  Tags,
  RefreshCw,
  Download,
  LogOut,
  Search,
  Plus,
  Copy,
  Eye,
  Menu,
  X,
  CalendarDays,
} from "lucide-react";

type Venue = { id: string; name: string; place: string | null };
type Category = {
  id: string;
  name: string;
  year_from: number;
  year_to: number;
  sort_order: number | null;
};

type RegistrationRow = {
  id: string;
  full_name: string;
  birth_date: string;
  phone: string;
  created_at: string;
  venue: Venue | null;
  category: Category | null;
};

function formatFecha(s: string) {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

function parseBirth(birthDate: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(birthDate ?? "");
  if (!m) return null;
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
}

function calcAge(birthDate: string) {
  const b = parseBirth(birthDate);
  if (!b) return null;
  const now = new Date();
  let age = now.getFullYear() - b.y;
  const m = now.getMonth() + 1 - b.m;
  if (m < 0 || (m === 0 && now.getDate() < b.d)) age--;
  return age;
}

function formatNacimiento(birthDate: string) {
  const b = parseBirth(birthDate);
  if (!b) return "—";
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(b.y, b.m - 1, b.d)));
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

function normalize(v: unknown, fallback: string) {
  return v == null || v === "" ? fallback : String(v);
}

function exportCSV(rows: RegistrationRow[]) {
  const headers = ["Nombre", "Edad", "Teléfono", "Sede", "Categoría", "Fecha"];

  const lines = rows.map((r) => {
    const sede = normalize(r.venue?.name, "Sin sede");
    const cat = normalize(r.category?.name, "Sin categoría");
    const age = calcAge(r.birth_date);
    const fecha = formatFecha(r.created_at);

    const cells = [
      r.full_name ?? "",
      age == null ? "" : String(age),
      r.phone ?? "",
      sede,
      cat,
      fecha,
    ].map((x) => `"${String(x).replaceAll('"', '""')}"`);

    return cells.join(",");
  });

  const csv = [headers.join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `registros_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

type AdminView = "registros" | "horarios" | "sedes" | "categorias";

export default function Dashboard() {
  const [active, setActive] = useState<AdminView>("registros");

  const [q, setQ] = useState("");
  const [sedeSel, setSedeSel] = useState("Todas");
  const [catSel, setCatSel] = useState("Todas");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [detailRow, setDetailRow] = useState<RegistrationRow | null>(null);

  const detailCloseRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);

  const PAGE_SIZE = 15;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<RegistrationRow[]>([]);

  const load = async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();

    const { data, error } = await supabase
      .from("player_registrations")
      .select(
        `
    id,
    full_name,
    birth_date,
    phone,
    created_at,
    venue:venues ( id, name, place ),
    category:categories ( id, name, year_from, year_to, sort_order )
  `
      )
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setRows([]);
    } else {
      const mapped: RegistrationRow[] = (data ?? []).map((r: Record<string, any>) => ({
        id: r.id,
        full_name: r.full_name,
        birth_date: r.birth_date,
        phone: r.phone,
        created_at: r.created_at,
        venue: r.venue ?? null,
        category: r.category ?? null,
      }));
      setRows(mapped);
    }

    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resetear página al cambiar filtros
  useEffect(() => { setPage(1); }, [q, sedeSel, catSel]);

  const data = useMemo(() => {
    const safe = Array.isArray(rows) ? rows : [];

    const sedesSet = new Set<string>();
    const catsSet = new Set<string>();

    for (const r of safe) {
      sedesSet.add(normalize(r.venue?.name, "Sin sede"));
      catsSet.add(normalize(r.category?.name, "Sin categoría"));
    }

    const sedes = ["Todas", ...Array.from(sedesSet).sort()];
    const categorias = ["Todas", ...Array.from(catsSet).sort()];

    const now = new Date();
    const last30 = safe.filter((r) => {
      const d = new Date(r.created_at);
      if (Number.isNaN(d.getTime())) return false;
      const diff = now.getTime() - d.getTime();
      return diff >= 0 && diff <= 30 * 24 * 60 * 60 * 1000;
    }).length;

    let filtrados = safe;

    if (sedeSel !== "Todas") {
      filtrados = filtrados.filter(
        (r) => normalize(r.venue?.name, "Sin sede") === sedeSel
      );
    }

    if (catSel !== "Todas") {
      filtrados = filtrados.filter(
        (r) => normalize(r.category?.name, "Sin categoría") === catSel
      );
    }

    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      filtrados = filtrados.filter((r) => {
        const nombre = String(r.full_name ?? "").toLowerCase();
        const tel = String(r.phone ?? "").toLowerCase();
        const sede = String(r.venue?.name ?? "").toLowerCase();
        const cat = String(r.category?.name ?? "").toLowerCase();
        return (
          nombre.includes(needle) ||
          tel.includes(needle) ||
          sede.includes(needle) ||
          cat.includes(needle)
        );
      });
    }

    const totalPages = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const paginados = filtrados.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

    return {
      total: safe.length,
      last30,
      sedes,
      categorias,
      filtrados,
      paginados,
      totalPages,
      safePage,
      sedesCount: Array.from(sedesSet).filter((x) => x !== "Sin sede").length,
      catsCount: Array.from(catsSet).filter((x) => x !== "Sin categoría").length,
    };
  }, [rows, q, sedeSel, catSel, page, PAGE_SIZE]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.assign("/auth/login");
  };

  const copyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
    } catch {
      // nada
    }
  };

  const panel =
    "rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_20px_50px_rgba(0,0,0,0.25)] backdrop-blur-sm";
  const soft = "rounded-2xl border border-white/10 bg-white/[0.04]";
  const fieldBase =
    "h-11 w-full rounded-md border border-white/20 bg-ink px-3 text-sm text-white placeholder:text-white/60 " +
    "focus-visible:border-rojo-claro focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-rojo-claro";
  const input = fieldBase;
  const select = fieldBase;

  const titles: Record<AdminView, string> = {
    registros: "Registros",
    horarios: "Horarios",
    sedes: "Sedes",
    categorias: "Categorías",
  };

  const closeDetail = () => setDetailRow(null);
  const closeDrawer = () => setMobileOpen(false);
  useDialog(!!detailRow, closeDetail, detailCloseRef);
  useDialog(mobileOpen, closeDrawer, drawerCloseRef);

  const btn =
    "inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/20 px-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 disabled:opacity-50 sm:px-4";

  const sidebar = (
    <>
      <div className="p-5">
        <Brand />
      </div>
      <div className="flex-1 overflow-y-auto px-3">
        <Nav
          active={active}
          onChange={(v) => {
            setActive(v);
            setMobileOpen(false);
          }}
        />
      </div>
      <div className="border-t border-white/10 p-4">
        <button onClick={handleLogout} className={cn(btn, "w-full")}>
          <LogOut size={16} strokeWidth={1.75} aria-hidden />
          Cerrar sesión
        </button>
      </div>
    </>
  );

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ink text-white lg:flex">
      <div aria-hidden className="pointer-events-none fixed -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-rojo/20 blur-[140px]" />
      {/* Detalle del jugador */}
      {detailRow && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
          onClick={closeDetail}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detalle-titulo"
            className={cn(panel, "max-h-[90vh] w-full max-w-md overflow-y-auto")}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 p-5">
              <div className="min-w-0">
                <h2
                  id="detalle-titulo"
                  className="break-words font-display text-2xl font-bold uppercase leading-tight"
                >
                  {detailRow.full_name}
                </h2>
                <p className="mt-1 text-sm text-white/70">
                  Registrado el {formatFecha(detailRow.created_at)}
                </p>
              </div>
              <button
                ref={detailCloseRef}
                onClick={closeDetail}
                aria-label="Cerrar detalle"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-white/20 transition-colors hover:bg-white/10"
              >
                <X size={18} strokeWidth={1.75} aria-hidden />
              </button>
            </div>
            <dl className="grid grid-cols-2 gap-5 p-5">
              {[
                ["Edad", calcAge(detailRow.birth_date) != null ? `${calcAge(detailRow.birth_date)} años` : "—"],
                ["Teléfono", detailRow.phone ?? "—"],
                ["Categoría", normalize(detailRow.category?.name, "Sin categoría")],
                ["Sede", normalize(detailRow.venue?.name, "Sin sede")],
                ["Nacimiento", formatNacimiento(detailRow.birth_date)],
                ["Registro", formatFecha(detailRow.created_at)],
              ].map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-sm text-white/70">{k}</dt>
                  <dd className="mt-0.5 break-words font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex gap-3 px-5 pb-5">
              {detailRow.phone ? (
                <>
                  <button onClick={() => copyPhone(detailRow.phone)} className={cn(btn, "flex-1")}>
                    <Copy size={16} strokeWidth={1.75} aria-hidden />
                    Copiar teléfono
                  </button>
                  <a
                    href={`https://wa.me/52${detailRow.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-rojo px-3 text-sm font-semibold text-white transition-colors hover:bg-rojo-hover"
                  >
                    Abrir WhatsApp
                  </a>
                </>
              ) : (
                <p className="text-sm text-white/70">Este registro no tiene teléfono.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Menú móvil */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú del panel"
          className="fixed inset-0 z-50 lg:hidden"
        >
          <div className="absolute inset-0 bg-black/70" onClick={closeDrawer} />
          <aside className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col border-r border-white/10 bg-ink-2">
            <div className="flex justify-end p-2 pb-0">
              <button
                ref={drawerCloseRef}
                onClick={closeDrawer}
                aria-label="Cerrar menú"
                className="grid h-11 w-11 place-items-center rounded-md transition-colors hover:bg-white/10"
              >
                <X size={20} strokeWidth={1.75} aria-hidden />
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      )}

      {/* Barra lateral de escritorio */}
      <aside className="sticky top-0 z-10 hidden h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-ink-2/90 backdrop-blur-md lg:flex">
        <div className="h-1 w-full bg-rojo" aria-hidden />
        {sidebar}
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
            <button
              className="grid h-11 w-11 place-items-center rounded-md border border-white/20 transition-colors hover:bg-white/10 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu size={20} strokeWidth={1.75} aria-hidden />
            </button>

            <h1 className="font-display text-3xl font-bold uppercase leading-none">
              {titles[active]}
            </h1>

            {active === "registros" && (
              <div className="ml-auto flex items-center gap-2">
                <Link
                  href="/#registro"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-rojo px-3 text-sm font-semibold text-white transition-colors hover:bg-rojo-hover sm:px-4"
                  aria-label="Registrar jugador"
                >
                  <Plus size={16} strokeWidth={2} aria-hidden />
                  <span className="hidden sm:inline">Registrar jugador</span>
                </Link>
                <button onClick={load} disabled={loading} className={btn} aria-label="Refrescar registros">
                  <RefreshCw
                    size={16}
                    strokeWidth={1.75}
                    className={loading ? "animate-spin motion-reduce:animate-none" : ""}
                    aria-hidden
                  />
                  <span className="hidden sm:inline">Refrescar</span>
                </button>
                <button
                  onClick={() => exportCSV(data.filtrados)}
                  disabled={data.filtrados.length === 0}
                  className={btn}
                  aria-label="Exportar a CSV"
                >
                  <Download size={16} strokeWidth={1.75} aria-hidden />
                  <span className="hidden sm:inline">Exportar CSV</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          {active === "registros" && (
            <div className="space-y-5">
              <div
                className="grid grid-cols-2 gap-3 lg:grid-cols-4"
                aria-live="polite"
                aria-busy={loading}
              >
                {[
                  { icon: <Users size={18} strokeWidth={1.75} aria-hidden />, n: data.total, one: "registro", many: "registros" },
                  { icon: <CalendarDays size={18} strokeWidth={1.75} aria-hidden />, n: data.last30, one: "nuevo en 30 días", many: "nuevos en 30 días" },
                  { icon: <MapPin size={18} strokeWidth={1.75} aria-hidden />, n: data.sedesCount, one: "sede", many: "sedes" },
                  { icon: <Tags size={18} strokeWidth={1.75} aria-hidden />, n: data.catsCount, one: "categoría", many: "categorías" },
                ].map((t) => (
                  <div key={t.many} className={cn(panel, "flex items-center gap-3 p-3 sm:p-4")}>
                    <span className="hidden h-10 w-10 shrink-0 place-items-center rounded-lg bg-rojo/20 text-rojo-claro min-[400px]:grid">
                      {t.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-3xl font-bold leading-none tabular-nums">
                        {loading ? "–" : t.n}
                      </div>
                      <div className="mt-1 text-sm text-white/75">
                        {t.n === 1 ? t.one : t.many}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-3 rounded-md border border-destructive/50 bg-destructive/15 p-4 text-sm"
                >
                  <span>No se pudieron cargar los registros. Revisa tu conexión.</span>
                  <button onClick={load} className={btn}>
                    Reintentar
                  </button>
                </div>
              ) : null}

              <div className={cn(soft, "p-4")}>
                <div className="flex flex-col gap-3 md:flex-row">
                  <div className="relative flex-1">
                    <Search
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/60"
                    />
                    <input
                      type="search"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      aria-label="Buscar por nombre, teléfono, sede o categoría"
                      placeholder="Buscar jugador o teléfono"
                      className={cn(input, "pl-10")}
                    />
                  </div>
                  <select
                    value={sedeSel}
                    onChange={(e) => setSedeSel(e.target.value)}
                    aria-label="Filtrar por sede"
                    className={cn(select, "md:w-56")}
                  >
                    {data.sedes.map((s) => (
                      <option key={s} value={s}>
                        {s === "Todas" ? "Todas las sedes" : s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={catSel}
                    onChange={(e) => setCatSel(e.target.value)}
                    aria-label="Filtrar por categoría"
                    className={cn(select, "md:w-56")}
                  >
                    {data.categorias.map((c) => (
                      <option key={c} value={c}>
                        {c === "Todas" ? "Todas las categorías" : c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={cn(panel, "overflow-hidden")}>
                <table className="w-full text-left text-sm">
                  <caption className="border-b border-white/10 px-4 py-3 text-left text-sm text-white/75">
                    {loading ? "Cargando…" : plural(data.filtrados.length, "registro", "registros")}
                  </caption>
                  <thead className="hidden border-b border-white/10 text-white/75 md:table-header-group">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-medium">Jugador</th>
                      <th scope="col" className="px-4 py-3 font-medium">Edad</th>
                      <th scope="col" className="px-4 py-3 font-medium">Teléfono</th>
                      <th scope="col" className="px-4 py-3 font-medium">Categoría</th>
                      <th scope="col" className="px-4 py-3 font-medium">Sede</th>
                      <th scope="col" className="px-4 py-3 text-right font-medium">
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="block divide-y divide-white/10 md:table-row-group">
                    {loading ? (
                      <tr className="block md:table-row">
                        <td colSpan={6} className="block px-4 py-10 text-white/70 md:table-cell">
                          Cargando…
                        </td>
                      </tr>
                    ) : data.filtrados.length === 0 ? (
                      <tr className="block md:table-row">
                        <td colSpan={6} className="block px-4 py-10 text-white/70 md:table-cell">
                          {data.total === 0
                            ? "Todavía no hay registros. Aparecerán aquí cuando alguien se registre en la página."
                            : "Ningún registro coincide con los filtros."}
                        </td>
                      </tr>
                    ) : (
                      data.paginados.map((r) => {
                        const sede = normalize(r.venue?.name, "Sin sede");
                        const cat = normalize(r.category?.name, "Sin categoría");
                        const age = calcAge(r.birth_date);
                        return (
                          <tr
                            key={r.id}
                            className="block px-4 py-3 transition-colors hover:bg-white/[0.04] md:table-row md:px-0 md:py-0"
                          >
                            <td className="block min-w-0 max-w-full py-1 md:table-cell md:max-w-xs md:px-4 md:py-3">
                              <div className="flex items-start gap-3">
                                <span
                                  aria-hidden
                                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rojo/25 font-display text-lg font-bold uppercase"
                                >
                                  {Array.from(String(r.full_name ?? "?").trim())[0] ?? "?"}
                                </span>
                                <div className="min-w-0">
                                  <div className="break-words font-semibold">{r.full_name}</div>
                                  <div className="text-xs text-white/70">
                                    Registrado el {formatFecha(r.created_at)}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="block whitespace-nowrap py-1 tabular-nums md:table-cell md:px-4 md:py-3">
                              <span className="text-white/70 md:hidden">Edad: </span>
                              {age == null ? "—" : `${age} años`}
                            </td>
                            <td className="block whitespace-nowrap py-1 tabular-nums md:table-cell md:px-4 md:py-3">
                              <span className="text-white/70 md:hidden">Teléfono: </span>
                              {r.phone ?? "—"}
                            </td>
                            <td className="block py-1 md:table-cell md:px-4 md:py-3">
                              <span className="text-white/70 md:hidden">Categoría: </span>
                              <span className="inline-block break-words rounded-full bg-rojo/20 px-2.5 py-0.5 text-sm font-medium text-white">{cat}</span>
                            </td>
                            <td className="block py-1 md:table-cell md:px-4 md:py-3">
                              <span className="text-white/70 md:hidden">Sede: </span>
                              <span className="break-words">{sede}</span>
                            </td>
                            <td className="block py-1 md:table-cell md:px-4 md:py-3">
                              <div className="flex gap-2 md:justify-end">
                                <button
                                  onClick={() => copyPhone(r.phone ?? "")}
                                  disabled={!r.phone}
                                  className="grid h-11 w-11 place-items-center rounded-md border border-white/20 transition-colors hover:bg-white/10 disabled:opacity-40"
                                  aria-label={`Copiar teléfono de ${r.full_name}`}
                                  title="Copiar teléfono"
                                >
                                  <Copy size={16} strokeWidth={1.75} aria-hidden />
                                </button>
                                <button
                                  onClick={() => setDetailRow(r)}
                                  className="grid h-11 w-11 place-items-center rounded-md border border-white/20 transition-colors hover:bg-white/10"
                                  aria-label={`Ver detalle de ${r.full_name}`}
                                  title="Ver detalle"
                                >
                                  <Eye size={16} strokeWidth={1.75} aria-hidden />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {data.totalPages > 1 && (
                <nav
                  aria-label="Paginación"
                  className="flex flex-wrap items-center justify-between gap-3"
                >
                  <span className="text-sm text-white/75">
                    Página {data.safePage} de {data.totalPages}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <PagBtn label="Anterior" disabled={data.safePage <= 1} onClick={() => setPage((p) => p - 1)} />
                    {Array.from({ length: Math.min(data.totalPages, 5) }, (_, i) => {
                      const p = data.safePage <= 3 ? i + 1 : data.safePage - 2 + i;
                      if (p < 1 || p > data.totalPages) return null;
                      return (
                        <PagBtn key={p} label={String(p)} active={p === data.safePage} onClick={() => setPage(p)} />
                      );
                    })}
                    <PagBtn label="Siguiente" disabled={data.safePage >= data.totalPages} onClick={() => setPage((p) => p + 1)} />
                  </div>
                </nav>
              )}
            </div>
          )}

          {active === "horarios" && (
            <HorariosAdmin panelClass={panel} softClass={soft} inputClass={input} selectClass={select} />
          )}
          {active === "sedes" && (
            <SedesAdmin panelClass={panel} softClass={soft} inputClass={input} />
          )}
          {active === "categorias" && (
            <CategoriasAdmin panelClass={panel} softClass={soft} inputClass={input} />
          )}
        </main>
      </div>
    </div>
  );
}

function useDialog(
  open: boolean,
  onClose: () => void,
  focusRef: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    focusRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <Image src="/img/toluca-logo.png" alt="" width={40} height={40} className="h-10 w-10 object-contain" />
      <div className="min-w-0">
        <div className="font-display text-xl font-bold uppercase leading-none">
          Toluca Altas Montañas
        </div>
        <div className="mt-1 text-xs text-white/70">Panel de administración</div>
      </div>
    </div>
  );
}

type AdminNavValue = "registros" | "horarios" | "sedes" | "categorias";

function Nav({
  active,
  onChange,
}: {
  active: AdminNavValue;
  onChange: (v: AdminNavValue) => void;
}) {
  const items: { id: AdminNavValue; label: string; icon: React.ReactNode }[] = [
    { id: "registros", label: "Registros", icon: <Users size={18} strokeWidth={1.75} aria-hidden /> },
    { id: "horarios", label: "Horarios", icon: <CalendarDays size={18} strokeWidth={1.75} aria-hidden /> },
    { id: "sedes", label: "Sedes", icon: <MapPin size={18} strokeWidth={1.75} aria-hidden /> },
    { id: "categorias", label: "Categorías", icon: <Tags size={18} strokeWidth={1.75} aria-hidden /> },
  ];
  return (
    <nav aria-label="Secciones del panel" className="space-y-1">
      {items.map((it) => (
        <button
          key={it.id}
          onClick={() => onChange(it.id)}
          aria-current={active === it.id ? "page" : undefined}
          className={cn(
            "flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
            active === it.id
              ? "bg-rojo text-white"
              : "text-white/80 hover:bg-white/10 hover:text-white"
          )}
        >
          {it.icon}
          {it.label}
        </button>
      ))}
    </nav>
  );
}

function PagBtn({
  label,
  onClick,
  disabled,
  active,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-current={active ? "page" : undefined}
      className={cn(
        "h-11 min-w-11 rounded-md border px-3 text-sm font-medium transition-colors",
        active
          ? "border-rojo bg-rojo text-white"
          : "border-white/20 text-white/85 hover:bg-white/10",
        disabled && "cursor-not-allowed opacity-40"
      )}
    >
      {label}
    </button>
  );
}
