import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, MerchantOrder, Payment, WebhookSignatureValidator, InvalidWebhookSignatureError } from "mercadopago";
import { createClient } from "@supabase/supabase-js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type NotificacionMp = {
  type?: string;
  topic?: string;
  action?: string;
  id?: string | number;
  data?: { id?: string | number };
};

function logMp(paso: string, detalle: unknown) {
  console.log("[mercadopago-webhook]", paso, detalle);
}

function leerUserId(externalReference?: string | null, metadata?: Record<string, unknown> | null) {
  const desdeReferencia = (externalReference || "").trim();
  if (UUID_RE.test(desdeReferencia)) return desdeReferencia;

  const candidatos = [metadata?.user_id, metadata?.userId, metadata?.external_reference];
  for (const valor of candidatos) {
    if (typeof valor === "string" && UUID_RE.test(valor.trim())) return valor.trim();
  }
  return null;
}

async function leerNotificacion(req: NextRequest) {
  const url = new URL(req.url);
  const query = Object.fromEntries(url.searchParams.entries());
  let rawBody = "";
  let body: NotificacionMp | null = null;

  if (req.method === "POST") {
    rawBody = await req.text();
    if (rawBody) {
      try {
        body = JSON.parse(rawBody) as NotificacionMp;
      } catch {
        const form = new URLSearchParams(rawBody);
        body = {
          topic: form.get("topic") || form.get("type") || undefined,
          id: form.get("id") || undefined,
          data: { id: form.get("data.id") || form.get("id") || undefined },
        };
      }
    }
  }

  const topic = String(body?.type || body?.topic || query.type || query.topic || "");
  const id = String(body?.data?.id || query["data.id"] || query.id || "");
  const dataId = String(query["data.id"] || id);

  logMp("notificacion recibida", {
    method: req.method,
    url: req.url,
    query,
    rawBody,
    body,
    topic,
    id,
    dataId,
    xSignature: req.headers.get("x-signature") ? "presente" : "ausente",
    xRequestId: req.headers.get("x-request-id"),
  });

  return { topic, id, dataId };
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
  logMp("resultado activar_premium_pago", { userId, data, error: error?.message || null });
  if (error) throw new Error(error.message);

  const result = data as { ok?: boolean; message?: string } | null;
  if (!result?.ok) throw new Error(result?.message || "No se pudo activar premium.");
}

async function procesarPago(paymentId: string, client: MercadoPagoConfig) {
  const payment = await new Payment(client).get({ id: paymentId });
  logMp("pago consultado", {
    paymentId,
    status: payment.status,
    currency_id: payment.currency_id,
    transaction_amount: payment.transaction_amount,
    external_reference: payment.external_reference,
    metadata: payment.metadata,
  });

  if (payment.status !== "approved") {
    logMp("pago no aprobado", { paymentId, status: payment.status });
    return;
  }

  const userId = leerUserId(payment.external_reference, payment.metadata as Record<string, unknown> | null);
  logMp("user_id extraido", { paymentId, external_reference: payment.external_reference, userId });
  if (!userId) {
    logMp("no se encontro user_id en external_reference ni metadata", { paymentId });
    return;
  }

  await activarPremium(userId);
  logMp("premium activado", { paymentId, userId });
}

async function procesarOrden(orderId: string, client: MercadoPagoConfig) {
  const order = await new MerchantOrder(client).get({ merchantOrderId: orderId });
  logMp("orden consultada", {
    orderId,
    external_reference: order.external_reference,
    payments: order.payments,
  });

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
    logMp("notificacion sin id", { topic });
    return NextResponse.json({ received: true }, { status: 200 });
  }

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    logMp("falta MERCADOPAGO_ACCESS_TOKEN", {});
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
      logMp("firma valida", { dataId });
    } catch (error) {
      if (error instanceof InvalidWebhookSignatureError) {
        logMp("firma invalida", { dataId, reason: error.reason });
        return NextResponse.json({ error: "Firma inválida." }, { status: 401 });
      }
      throw error;
    }
  }

  try {
    const client = new MercadoPagoConfig({ accessToken });
    const esOrden = topic.includes("merchant_order");

    if (esOrden) {
      await procesarOrden(id, client);
    } else {
      try {
        await procesarPago(id, client);
      } catch (error) {
        logMp("fallo consulta de pago, se intenta merchant_order", {
          id,
          error: error instanceof Error ? error.message : error,
        });
        await procesarOrden(id, client);
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo procesar el webhook.";
    logMp("error procesando webhook", { id, topic, message });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  return manejarWebhook(req);
}

export async function POST(req: NextRequest) {
  return manejarWebhook(req);
}
