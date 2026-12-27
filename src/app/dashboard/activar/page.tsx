"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ActivarPage() {
  const router = useRouter();
  const [codigo, setCodigo] = useState("");
  const [premium, setPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [pagando, setPagando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/dashboard");
        return;
      }
      const { data } = await supabase.from("profiles").select("premium").eq("id", user.id).single();
      setPremium(!!data?.premium);
      setLoading(false);
    };
    load();
  }, [router]);

  const activar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setMensaje(null);
    setError(null);

    const { data, error: rpcError } = await supabase.rpc("redeem_activation_code", {
      p_code: codigo.trim().toUpperCase(),
    });

    setEnviando(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }

    const result = data as { ok?: boolean; message?: string } | null;
    if (!result?.ok) {
      setError(result?.message || "No se pudo activar el código.");
      return;
    }

    setPremium(true);
    setMensaje(result.message || "Tu cuenta quedó activada como premium.");
    setCodigo("");
  };

  const pagar = async () => {
    setPagando(true);
    setMensaje(null);
    setError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        setPagando(false);
        setError("Inicia sesión para pagar.");
        return;
      }

      const res = await fetch("/api/create-preference", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
      });
      const body = await res.json().catch(() => null) as { init_point?: string; error?: string } | null;
      const checkout = body?.init_point;

      if (!res.ok || !checkout) {
        setPagando(false);
        setError(body?.error || "No se pudo iniciar el pago con Mercado Pago.");
        return;
      }

      window.location.assign(checkout);
    } catch {
      setPagando(false);
      setError("No se pudo conectar con Mercado Pago.");
    }
  };

  if (loading) {
    return <p className="text-sm text-[#6B6560]">Cargando...</p>;
  }

  return (
    <div className="max-w-xl">
      <p className="text-xs uppercase tracking-widest text-[#C45C26]">Cuenta</p>
      <h1 className="text-2xl sm:text-3xl font-semibold mt-1">Activar premium</h1>
      <p className="text-[#6B6560] mt-1 mb-6 text-sm">Paga la activación o ingresa el código que te entregaron.</p>

      <div className="bg-white border border-[#E8E4DF] rounded-2xl p-5 sm:p-6">
        {premium ? (
          <p className="text-sm text-[#C45C26]">Tu cuenta ya es premium.</p>
        ) : (
          <div className="space-y-6">
            <button
              type="button"
              onClick={pagar}
              disabled={pagando || enviando}
              className="w-full px-6 py-3 bg-[#009EE3] text-white hover:bg-[#0082BD] rounded-xl text-sm disabled:opacity-50"
            >
              {pagando ? "Redirigiendo..." : "Pagar $39.000 con Mercado Pago"}
            </button>

            <form onSubmit={activar} className="space-y-4">
              <div>
                <label className="block text-sm text-[#6B6560] mb-1">Código de activación</label>
                <input
                  required
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                  placeholder="ABCD2345"
                  className="w-full px-4 py-3 border border-[#E8E4DF] rounded-xl tracking-wide"
                />
              </div>
              <button
                disabled={enviando || pagando}
                className="px-6 py-3 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm disabled:opacity-50"
              >
                {enviando ? "Activando..." : "Activar"}
              </button>
            </form>
          </div>
        )}
        {mensaje && <p className="text-sm text-[#C45C26] mt-4">{mensaje}</p>}
        {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
      </div>
    </div>
  );
}
