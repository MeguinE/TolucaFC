import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const UUID_OR_ID = /^[\w-]{1,64}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(req: Request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
      console.error("player-registrations: faltan variables del servidor");
      return NextResponse.json(
        { error: "Servicio no disponible por ahora." },
        { status: 500 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
    }

    const full_name = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const birth_date = typeof body.birth_date === "string" ? body.birth_date : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
    const venue_id = typeof body.venue_id === "string" ? body.venue_id : "";
    const category_id = typeof body.category_id === "string" ? body.category_id : "";

    if (!full_name || !birth_date || !phone || !venue_id || !category_id) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
    }
    if (
      full_name.length > 120 ||
      !ISO_DATE.test(birth_date) ||
      phone.length !== 10 ||
      !UUID_OR_ID.test(venue_id) ||
      !UUID_OR_ID.test(category_id)
    ) {
      return NextResponse.json({ error: "Datos no válidos" }, { status: 400 });
    }

    const supabase = createClient(url, serviceKey, {
      auth: { persistSession: false },
    });

    const { error } = await supabase.from("player_registrations").insert({
      full_name,
      birth_date,
      phone,
      venue_id,
      category_id,
    });

    if (error) {
      console.error("player-registrations: error de inserción", error.message);
      return NextResponse.json(
        { error: "No se pudo guardar el registro." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    console.error("player-registrations:", e);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}
