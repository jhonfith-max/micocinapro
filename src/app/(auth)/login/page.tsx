"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LogoLockup } from "@/components/LogoMark";

const PASOS = [
  { n: "01", titulo: "Compras reales", texto: "Registra la factura del proveedor y parte del costo real." },
  { n: "02", titulo: "Pérdidas controladas", texto: "Incluye la merma para que el plato cubra lo que se pierde." },
  { n: "03", titulo: "Salsas y bases", texto: "Costea las preparaciones, no solo el plato final." },
  { n: "04", titulo: "Margen claro", texto: "Define el food cost y obtén un precio de venta coherente." },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [recuperando, setRecuperando] = useState(false);

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMensaje("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      const texto = error.message.toLowerCase();
      if (texto.includes("invalid") || texto.includes("credentials")) {
        setError("El correo o la contraseña no coinciden. Revísalos e inténtalo de nuevo.");
      } else if (texto.includes("confirm")) {
        setError("Confirma tu correo antes de entrar. Revisa tu bandeja de entrada.");
      } else if (texto.includes("rate") || texto.includes("limit")) {
        setError("Hubo demasiados intentos. Espera un momento y vuelve a probar.");
      } else {
        setError("No pudimos iniciar sesión. Revisa tus datos e inténtalo de nuevo.");
      }
      return;
    }
    router.push("/dashboard");
  };

  const recuperar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMensaje("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      const texto = error.message.toLowerCase();
      if (texto.includes("rate") || texto.includes("limit")) setError("Espera un momento antes de pedir otro correo.");
      else if (texto.includes("invalid") || texto.includes("email")) setError("Revisa que el correo esté bien escrito.");
      else setError("No pudimos enviar el enlace. Inténtalo de nuevo.");
      return;
    }
    setMensaje("Revisa tu correo para restablecer la contraseña");
  };

  return (
    <div
      className="min-h-screen w-full font-sans text-[#1C1B19]"
      style={{
        backgroundColor: "#F6F4F1",
        backgroundImage: "radial-gradient(circle, #E8E4DF 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-8 flex justify-center sm:mb-10">
          <Link href="/" className="hover:opacity-80 transition-opacity" aria-label="Ir al inicio">
            <LogoLockup markClassName="h-8 w-auto" wordClassName="text-lg" />
          </Link>
        </div>

        <div className="grid flex-1 items-start gap-8 lg:grid-cols-[1fr_420px] lg:items-center lg:gap-12">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C45C26]">
              Costeo para restaurantes
            </p>
            <h1
              className="mt-3 max-w-xl text-3xl leading-tight sm:text-4xl"
              style={{ fontFamily: "Playfair Display, serif" }}
            >
              Entra y sigue costeando tu carta
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#6B6560] sm:text-base">
              Compras, mermas, recetas y food cost en un solo lugar.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {PASOS.map((paso) => (
                <article
                  key={paso.n}
                  className="rounded-xl border border-[#E8E4DF] bg-white/80 px-4 py-4"
                >
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#C45C26]">{paso.n}</p>
                  <h2 className="mt-1 text-sm font-semibold text-[#1C1B19]">{paso.titulo}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B6560]">{paso.texto}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="rounded-2xl border border-[#E8E4DF] bg-white p-6 shadow-[0_18px_50px_rgba(28,27,25,0.08)] sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C45C26]">
                {recuperando ? "Recuperar acceso" : "Iniciar sesión"}
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[#1C1B19]">
                {recuperando ? "Recuperar contraseña" : "Entrar a tu cuenta"}
              </h2>
              <p className="mt-1 text-sm text-[#6B6560]">
                {recuperando ? "Te enviamos un enlace a tu correo." : "Usa el correo con el que creaste tu cuenta."}
              </p>

              {error && (
                <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}
              {mensaje && (
                <p role="status" className="mt-4 rounded-xl border border-[#E8E4DF] bg-[#F6F4F1] px-3 py-2 text-sm text-[#C45C26]">
                  {mensaje}
                </p>
              )}

              <form onSubmit={recuperando ? recuperar : entrar} className="mt-6">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[#1C1B19]">
                      Correo electrónico
                    </label>
                    <input
                      id="login-email"
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      className="w-full rounded-xl border border-[#E8E4DF] bg-[#FAFAFA] px-4 py-3 text-sm text-[#1C1B19] placeholder-[#A09A8D] transition-colors focus:border-[#C45C26] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C45C26]/20"
                      placeholder="chef@restaurante.com"
                    />
                  </div>
                  {!recuperando && (
                    <div>
                      <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-[#1C1B19]">
                        Contraseña
                      </label>
                      <input
                        id="login-password"
                        required
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        className="w-full rounded-xl border border-[#E8E4DF] bg-[#FAFAFA] px-4 py-3 text-sm text-[#1C1B19] placeholder-[#A09A8D] transition-colors focus:border-[#C45C26] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C45C26]/20"
                        placeholder="Tu contraseña"
                      />
                    </div>
                  )}
                </div>

                <button
                  disabled={loading}
                  className="mt-6 w-full rounded-xl bg-[#C45C26] py-4 text-base font-semibold text-white shadow-[0_10px_24px_rgba(196,92,38,0.28)] transition-all hover:bg-[#A34B1E] hover:shadow-[0_12px_28px_rgba(196,92,38,0.34)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (recuperando ? "Enviando..." : "Entrando...") : (recuperando ? "Enviar enlace" : "Entrar y costear")}
                </button>
                <p className="mt-3 text-center text-xs text-[#A39E97]">Tus datos están seguros</p>

                <button
                  type="button"
                  onClick={() => {
                    setRecuperando((prev) => !prev);
                    setError("");
                    setMensaje("");
                  }}
                  className="mt-4 w-full text-center text-sm font-medium text-[#C45C26] hover:underline"
                >
                  {recuperando ? "Volver a entrar" : "¿Olvidaste tu contraseña?"}
                </button>

                <p className="mt-4 text-center text-sm text-[#6B6560]">
                  ¿No tienes cuenta?{" "}
                  <button
                    type="button"
                    onClick={() => router.push("/register")}
                    className="font-medium text-[#C45C26] hover:underline"
                  >
                    Crear cuenta
                  </button>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
