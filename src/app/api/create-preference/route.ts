import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { createClient } from "@supabase/supabase-js";

const PRECIO_PREMIUM_COP = 10000;

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return NextResponse.json({ error: "Inicia sesión para pagar." }, { status: 401 });
  }

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    return NextResponse.json({ error: "Falta configurar MERCADOPAGO_ACCESS_TOKEN." }, { status: 500 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnon) {
    return NextResponse.json({ error: "Falta la configuración de Supabase." }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnon);
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ error: "Inicia sesión para pagar." }, { status: 401 });
  }

  const origin = req.headers.get("origin") || "https://micocinapro.vercel.app";
  const esPublico = origin.startsWith("https://");

  try {
    const client = new MercadoPagoConfig({ accessToken });
    const preference = new Preference(client);
    const result = await preference.create({
      body: {
        items: [
          {
            id: "micocinapro-premium",
            title: "MiCocinaPro - Activación Premium",
            quantity: 1,
            unit_price: PRECIO_PREMIUM_COP,
            currency_id: "COP",
          },
        ],
        metadata: { user_id: user.id },
        external_reference: user.id,
        payer: user.email ? { email: user.email } : undefined,
        back_urls: {
          success: "https://micocinapro-dmd4q1c7y-jhon-team1.vercel.app/dashboard/activar?status=success",
          failure: "https://micocinapro-dmd4q1c7y-jhon-team1.vercel.app/dashboard/activar?status=failure",
          pending: "https://micocinapro-dmd4q1c7y-jhon-team1.vercel.app/dashboard/activar?status=pending",
        },
        ...(esPublico
          ? {
              auto_return: "approved",
              notification_url: `${origin}/api/webhooks/mercadopago`,
            }
          : {}),
      },
    });

    if (!result.init_point) {
      return NextResponse.json({ error: "No se pudo crear el pago." }, { status: 500 });
    }

    return NextResponse.json({ init_point: result.init_point });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear el pago.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
