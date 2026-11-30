import { createClient } from "@supabase/supabase-js";

// Orden preferido de las sedes en la página. Las que no estén aquí van después, por nombre.
const PREFERRED_ORDER = ["río blanco", "jalapilla", "acultzingo"];

/** "ACULTZINGO" -> "Acultzingo". Los nombres que ya tienen minúsculas no se tocan. */
export function niceVenueName(name: string) {
  const n = name.trim();
  if (n !== n.toUpperCase()) return n;
  return n.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, s, c) => s + c.toUpperCase());
}

export function compareVenueNames(a: string, b: string) {
  const ia = PREFERRED_ORDER.indexOf(a.trim().toLowerCase());
  const ib = PREFERRED_ORDER.indexOf(b.trim().toLowerCase());
  if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  return a.localeCompare(b, "es");
}

/** "A, B y C" */
export function listEs(names: string[]) {
  return new Intl.ListFormat("es", { style: "long", type: "conjunction" }).format(names);
}

/** Nombres de las sedes registradas, ordenados y con mayúsculas normalizadas. */
export async function getVenueNames(): Promise<string[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !anon) return [];
  try {
    const { data, error } = await createClient(url, anon, {
      auth: { persistSession: false },
    })
      .from("venues")
      .select("name");
    if (error || !data) return [];
    return data
      .map((v) => String(v.name ?? ""))
      .filter(Boolean)
      .sort(compareVenueNames)
      .map(niceVenueName);
  } catch {
    return [];
  }
}
