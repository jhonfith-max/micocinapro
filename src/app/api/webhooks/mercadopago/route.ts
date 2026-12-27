import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, MerchantOrder, Payment, WebhookSignatureValidator, InvalidWebhookSignatureError } from "mercadopago";
import { createClient } from "@supabase/supabase-js";

const PRECIO_PREMIUM_COP = 99000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function leerUserId(externalReference?: string | null, metadata?: Record<string, unknown> | null) {
  const candidatos = [
    externalReference,
    typeof metadata?.user_id === "string" ? metadata.user_id : null,
    typeof metadata?.userId === "string" ? metadata.userId : null,
  ];
  return candidatos.find((valor) => !!valor && UUID_RE.test(valor)) || null;
}

async function leerNotificacion(req: NextRequest) {
  const url = new URL(req.url);
  const queryId = url.searchParams.get("data.id") || url.searchParams.get("id");
  const queryTopic = url.searchParams.get("type") || url.searchParams.get("topic");

  let body: { type?: string; topic?: string; action?: string; data?: { id?: string | number } } | null = null;
  if (req.method === "POST") {
    body = await req.json().catch(() => null);
  }

  const topic = body?.type || body?.topic || queryTopic || "";
  const id = String(body?.data?.id || queryId || "");
  return { topic, id, dataId: url.searchParams.get("data.id") || id };
}

async function activarPremium(userId: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRole) {
    throw new Error("Falta configurar SUPABASE_SERVICE_ROLE_KEY.");
  }

  const supabase = createClient(supabaseUrl, serviceRole, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.rpc("activar_premium_pago", { p_user_id: userId });
  if (error) throw new Error(error.message);

  const result = data as { ok?: boolean; message?: string } | null;
  if (!result?.ok) throw new Error(result?.message || "No se pudo activar premium.");
}

async function procesarPago(paymentId: string, client: MercadoPagoConfig) {
  const payment = await new Payment(client).get({ id: paymentId });
  if (payment.status !== "approved") return;

  const monto = Number(payment.transaction_amount || 0);
  if (payment.currency_id && payment.currency_id !== "COP") return;
  if (monto !== PRECIO_PREMIUM_COP) return;

  const userId = leerUserId(payment.external_reference, payment.metadata as Record<string, unknown> | null);
  if (!userId) return;

  await activarPremium(userId);
}

async function procesarOrden(orderId: string, client: MercadoPagoConfig) {
  const order = await new MerchantOrder(client).get({ merchantOrderId: orderId });
  const pagos = order.payments || [];
  for (const pago of pagos) {
    if (pago.id && pago.status === "approved") {
      await procesarPago(String(pago.id), client);
    }
  }
}

async function manejarWebhook(req: NextRequest) {
  const { topic, id, dataId } = await leerNotificacion(req);
  if (!id) {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    return NextResponse.json({ error: "Falta configurar MERCADOPAGO_ACCESS_TOKEN." }, { status: 500 });
  }

  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (secret) {
    try {
      WebhookSignatureValidator.validate({
        xSignature: req.headers.get("x-signature"),
        xRequestId: req.headers.get("x-request-id"),
        dataId,
        secret,
      });
    } catch (error) {
      if (error instanceof InvalidWebhookSignatureError) {
        return NextResponse.json({ error: "Firma inválida." }, { status: 401 });
      }
      throw error;
    }
  }

  try {
    const client = new MercadoPagoConfig({ accessToken });
    if (topic.includes("merchant_order")) {
      await procesarOrden(id, client);
    } else {
      await procesarPago(id, client);
    }
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo procesar el webhook.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  return manejarWebhook(req);
}

export async function POST(req: NextRequest) {
  return manejarWebhook(req);
}
