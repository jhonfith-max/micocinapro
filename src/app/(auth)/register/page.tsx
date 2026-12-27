"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LogoLockup } from "@/components/LogoMark";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const registrar = async (e: React.FormEvent) => {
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
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      return;
    }

    setMensaje("Revisa tu correo para confirmar la cuenta y luego entra.");
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-8 font-sans"
      style={{
        backgroundColor: "#F6F4F1",
        backgroundImage: "radial-gradient(circle, #E8E4DF 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <LogoLockup markClassName="h-7 w-auto" wordClassName="text-base" />
          </Link>
        </div>

        <div className="bg-white border border-[#E8E4DF] rounded-2xl p-8 shadow-[0_8px_30px_rgba(0,0,0,0.06)] relative overflow-hidden">
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-[#FDFBF7]/80 backdrop-blur-sm border border-[#E5DEC9] shadow-sm opacity-90"
            style={{ clipPath: "polygon(2% 0, 98% 5%, 100% 100%, 0 95%)", transform: "rotate(-2deg)" }}
          />

          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-[#1C1B19]">Crear cuenta</h1>
            <p className="text-sm text-[#6B6560] mt-1">Regístrate con tu correo y empieza a costear tu carta.</p>
          </div>

          {error && <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-lg font-medium">{error}</div>}
          {mensaje && <div className="mb-4 p-3 bg-[#F6F4F1] border border-[#E8E4DF] text-[#C45C26] text-xs rounded-lg font-medium">{mensaje}</div>}

          <form onSubmit={registrar} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1B19] mb-1.5">Correo electrónico</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FAFAFA] border border-[#E8E4DF] rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-[#C45C26]/20 focus:border-[#C45C26] focus:outline-none transition-colors"
                placeholder="chef@restaurante.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1B19] mb-1.5">Contraseña</label>
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FAFAFA] border border-[#E8E4DF] rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-[#C45C26]/20 focus:border-[#C45C26] focus:outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1B19] mb-1.5">Confirmar contraseña</label>
              <input
                required
                minLength={6}
                type="password"
                value={confirmacion}
                onChange={(e) => setConfirmacion(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FAFAFA] border border-[#E8E4DF] rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-[#C45C26]/20 focus:border-[#C45C26] focus:outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>

            <button
              disabled={loading}
              className="w-full py-3 mt-2 rounded-lg text-white text-sm font-medium transition-all bg-[#C45C26] hover:bg-[#A34B1E] shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#E8E4DF] text-center">
            <p className="text-xs text-[#6B6560]">
              ¿Ya tienes cuenta? <Link href="/login" className="text-[#C45C26] font-medium hover:underline">Entra aquí</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
