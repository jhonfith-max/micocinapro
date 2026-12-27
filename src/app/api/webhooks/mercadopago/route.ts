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
  console.log("[mercadopago-webhook]", paso, JSON.stringify(detalle));
}

function ok() {
  return NextResponse.json({ received: true }, { status: 200 });
}

function leerUserId(...valores: Array<unknown>) {
  for (const valor of valores) {
    if (typeof valor !== "string" && typeof valor !== "number") continue;
    const texto = String(valor).trim();
    if (UUID_RE.test(texto)) return texto;
  }
  return null;
}

function crearSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRole) {
    throw new Error("Falta configurar SUPABASE_SERVICE_ROLE_KEY.");
  }
  return createClient(supabaseUrl, serviceRole, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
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

  const topic = String(body?.type || body?.topic || query.type || query.topic || "").toLowerCase();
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
    headers: {
      xSignature: req.headers.get("x-signature") ? "presente" : "ausente",
      xRequestId: req.headers.get("x-request-id"),
      contentType: req.headers.get("content-type"),
    },
  });

  return { topic, id, dataId };
}

async function activarPremium(userId: string) {
  const supabase = crearSupabaseAdmin();

  const rpc = await supabase.rpc("activar_premium_pago", { p_user_id: userId });
  logMp("resultado activar_premium_pago", {
    userId,
    data: rpc.data,
    error: rpc.error?.message || null,
  });

  if (!rpc.error && (rpc.data as { ok?: boolean } | null)?.ok) {
    const perfil = await supabase.from("profiles").select("id, premium").eq("id", userId).maybeSingle();
    logMp("perfil despues de rpc", perfil.data);
    return;
  }

  const update = await supabase.from("profiles").update({ premium: true }).eq("id", userId).select("id, premium").maybeSingle();
  logMp("resultado update directo", {
    userId,
    data: update.data,
    error: update.error?.message || null,
  });

  if (update.error || !update.data?.premium) {
    throw new Error(rpc.error?.message || update.error?.message || "No se pudo activar premium.");
  }
}

async function procesarPago(paymentId: string, client: MercadoPagoConfig, referenciaOrden?: string | null) {
  const payment = await new Payment(client).get({ id: paymentId });
  logMp("pago consultado", {
    paymentId,
    status: payment.status,
    status_detail: payment.status_detail,
    currency_id: payment.currency_id,
    transaction_amount: payment.transaction_amount,
    external_reference: payment.external_reference,
    metadata: payment.metadata,
    order: payment.order,
  });

  if (payment.status !== "approved") {
    logMp("pago no aprobado", { paymentId, status: payment.status });
    return;
  }

  let referencia = payment.external_reference || referenciaOrden || null;
  if (!leerUserId(referencia) && payment.order?.id) {
    const order = await new MerchantOrder(client).get({ merchantOrderId: payment.order.id });
    logMp("orden del pago consultada", {
      orderId: payment.order.id,
      external_reference: order.external_reference,
    });
    referencia = order.external_reference || referencia;
  }

  const metadata = (payment.metadata || {}) as Record<string, unknown>;
  const userId = leerUserId(referencia, metadata.user_id, metadata.userId, metadata.external_reference);
  logMp("user_id extraido", {
    paymentId,
    external_reference: payment.external_reference,
    referenciaOrden,
    referenciaFinal: referencia,
    userId,
  });

  if (!userId) {
    logMp("no se encontro user_id", { paymentId, external_reference: payment.external_reference, metadata });
    return;
  }

  await activarPremium(userId);
  logMp("premium activado", { paymentId, userId });
}

async function procesarOrden(orderId: string, client: MercadoPagoConfig) {
  const order = await new MerchantOrder(client).get({ merchantOrderId: orderId });
  logMp("orden consultada", {
    orderId,
    status: order.status,
    order_status: order.order_status,
    external_reference: order.external_reference,
    payments: order.payments,
  });

  const pagos = order.payments || [];
  let procesoAlgunPago = false;
  for (const pago of pagos) {
    if (pago.id && pago.status === "approved") {
      procesoAlgunPago = true;
      await procesarPago(String(pago.id), client, order.external_reference);
    }
  }

  if (!procesoAlgunPago) {
    logMp("orden sin pagos aprobados", { orderId, payments: pagos });
  }
}

async function manejarWebhook(req: NextRequest) {
  try {
    const { topic, id, dataId } = await leerNotificacion(req);
    if (!id) {
      logMp("notificacion sin id", { topic });
      return ok();
    }

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      logMp("falta MERCADOPAGO_ACCESS_TOKEN", {});
      return ok();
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
          logMp("firma invalida, se continua verificando el pago con el access token", {
            dataId,
            reason: error.reason,
          });
        } else {
          logMp("error validando firma", { error: error instanceof Error ? error.message : error });
        }
      }
    }

    const client = new MercadoPagoConfig({ accessToken });
    const esOrden = topic.includes("merchant_order");
    const esPago = !topic || topic.includes("payment");

    logMp("tipo de notificacion", { topic, id, esPago, esOrden });

    if (esOrden) {
      await procesarOrden(id, client);
    } else if (esPago) {
      try {
        await procesarPago(id, client);
      } catch (error) {
        logMp("fallo consulta de pago, se intenta merchant_order", {
          id,
          error: error instanceof Error ? error.message : error,
        });
        await procesarOrden(id, client);
      }
    } else {
      logMp("topic no manejado, se intenta pago y luego orden", { topic, id });
      try {
        await procesarPago(id, client);
      } catch {
        await procesarOrden(id, client);
      }
    }
  } catch (error) {
    logMp("error procesando webhook", {
      error: error instanceof Error ? error.message : error,
    });
  }

  return ok();
}

export async function GET(req: NextRequest) {
  return manejarWebhook(req);
}

export async function POST(req: NextRequest) {
  return manejarWebhook(req);
}
