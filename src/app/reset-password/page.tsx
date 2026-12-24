"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LogoLockup } from "@/components/LogoMark";

function llegoDesdeRecuperacion() {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const query = new URLSearchParams(window.location.search);
  return hash.get("type") === "recovery" || query.get("type") === "recovery" || !!query.get("code");
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [loading, setLoading] = useState(false);
  const [listo, setListo] = useState(false);
  const [revisando, setRevisando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    let activo = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!activo) return;
      if (event === "PASSWORD_RECOVERY" || (llegoDesdeRecuperacion() && session)) {
        setListo(true);
        setRevisando(false);
      }
    });

    const preparar = async () => {
      const query = new URLSearchParams(window.location.search);
      const code = query.get("code");

      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (!activo) return;
        if (exchangeError) {
          const { data } = await supabase.auth.getSession();
          if (!activo) return;
          if (data.session) {
            setListo(true);
            setRevisando(false);
            return;
          }
          setError("El enlace de recuperación no es válido o ya venció.");
          setRevisando(false);
          return;
        }
        setListo(true);
        setRevisando(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!activo) return;
      if (llegoDesdeRecuperacion() && data.session) {
        setListo(true);
      } else if (!llegoDesdeRecuperacion()) {
        setError("Abre el enlace que llegó a tu correo para restablecer la contraseña.");
      }
      setRevisando(false);
    };

    preparar();
    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirmacion) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMensaje("Contraseña actualizada. Ya puedes entrar.");
    setTimeout(() => router.push("/login"), 1200);
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center px-4 py-10 font-sans"
      style={{
        backgroundColor: "#F6F4F1",
        backgroundImage: "radial-gradient(circle, #E8E4DF 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="w-full max-w-sm bg-white border border-[#D1C9B6] rounded-sm p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
        <div className="flex justify-center mb-6">
          <LogoLockup markClassName="h-7 w-auto" wordClassName="text-base" />
        </div>
        <h1 className="text-xl font-bold text-[#1C1B19]">Restablecer contraseña</h1>
        <p className="mt-1 text-xs text-[#6B6560]">Escribe y confirma tu nueva contraseña.</p>
        {error && <p className="mt-2 text-xs text-red-500 font-medium">{error}</p>}
        {mensaje && <p className="mt-2 text-xs text-[#C45C26] font-medium">{mensaje}</p>}
        {revisando && <p className="mt-4 text-xs text-[#6B6560]">Revisando el enlace...</p>}
        {listo && !mensaje && (
          <form onSubmit={guardar} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#6B6560] mb-1">Nueva contraseña</label>
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#FAFAFA] border border-[#E8E4DF] rounded-md text-sm text-[#1C1B19] focus:bg-white focus:ring-2 focus:ring-[#C45C26]/20 focus:border-[#C45C26] focus:outline-none"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B6560] mb-1">Confirmar contraseña</label>
              <input
                required
                minLength={6}
                type="password"
                value={confirmacion}
                onChange={(e) => setConfirmacion(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#FAFAFA] border border-[#E8E4DF] rounded-md text-sm text-[#1C1B19] focus:bg-white focus:ring-2 focus:ring-[#C45C26]/20 focus:border-[#C45C26] focus:outline-none"
                placeholder="••••••••"
              />
            </div>
            <button
              disabled={loading}
              className="w-full py-2.5 rounded-md text-white text-sm font-medium bg-[#C45C26] hover:bg-[#A34B1E] disabled:opacity-70"
            >
              {loading ? "Guardando..." : "Guardar contraseña"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
