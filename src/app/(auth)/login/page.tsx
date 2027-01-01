"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LogoLockup } from "@/components/LogoMark";

const PASOS = [
  { n: "01", titulo: "Compras reales", texto: "Registra la factura del proveedor y parte del costo real.", icono: "compras" },
  { n: "02", titulo: "Pérdidas controladas", texto: "Incluye la merma para que el plato cubra lo que se pierde.", icono: "merma" },
  { n: "03", titulo: "Salsas y bases", texto: "Costea las preparaciones, no solo el plato final.", icono: "salsas" },
  { n: "04", titulo: "Margen claro", texto: "Define el food cost y obtén un precio de venta coherente.", icono: "margen" },
] as const;

function IconoPaso({ tipo }: { tipo: (typeof PASOS)[number]["icono"] }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-4 w-4",
    "aria-hidden": true,
  };

  if (tipo === "compras") {
    return (
      <svg {...common}>
        <path d="M6 7h15l-1.4 8.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.6L5.2 4H3" />
        <circle cx="9" cy="20" r="1.2" />
        <circle cx="18" cy="20" r="1.2" />
      </svg>
    );
  }

  if (tipo === "merma") {
    return (
      <svg {...common}>
        <path d="M12 3v4" />
        <path d="M8 7h8l1.5 4H6.5L8 7Z" />
        <path d="M5 11h14v2.5a7 7 0 0 1-14 0V11Z" />
      </svg>
    );
  }

  if (tipo === "salsas") {
    return (
      <svg {...common}>
        <path d="M8 10c0-3 1.8-5 4-5s4 2 4 5" />
        <path d="M6 10h12v2.5a6 6 0 0 1-12 0V10Z" />
        <path d="M9 19h6" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="M4 19V9" />
      <path d="M10 19V5" />
      <path d="M16 19v-7" />
      <path d="M3 19h18" />
    </svg>
  );
}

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
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B45322]">
              Costeo para restaurantes
            </p>
            <h1
              className="mt-3 max-w-xl text-3xl leading-tight sm:text-4xl"
              style={{ fontFamily: "Playfair Display, serif" }}
            >
              Entra y sigue costeando tu carta
            </h1>
            <p
              className="mt-3 max-w-lg text-lg leading-snug text-[#B45322] sm:text-xl"
              style={{ fontFamily: "Playfair Display, serif" }}
            >
              Aquí cada gramo cuenta.
            </p>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#6B6560] sm:text-base">
              Compras, mermas, recetas y food cost en un solo lugar.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {PASOS.map((paso) => (
                <article
                  key={paso.n}
                  className="rounded-xl border border-[#E8E4DF] bg-white/80 px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p
                      className="text-2xl leading-none text-[#B45322]"
                      style={{ fontFamily: "Playfair Display, serif" }}
                    >
                      {paso.n}
                    </p>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F4F1] text-[#B45322]">
                      <IconoPaso tipo={paso.icono} />
                    </span>
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-[#1C1B19]">{paso.titulo}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B6560]">{paso.texto}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative overflow-hidden rounded-2xl border border-[#E4D5C8] bg-[#FFFCF9] p-6 shadow-[0_18px_50px_rgba(180,83,34,0.08)] sm:p-8">
              <div className="absolute inset-x-0 top-0 h-1 bg-[#B45322]/80" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B45322]">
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
                <p role="status" className="mt-4 rounded-xl border border-[#E8E4DF] bg-[#F6F4F1] px-3 py-2 text-sm text-[#B45322]">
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
                      className="w-full rounded-xl border border-[#E4D5C8] bg-white px-4 py-3 text-sm text-[#1C1B19] placeholder-[#8A7F76] transition-colors focus:border-[#B45322] focus:outline-none focus:ring-2 focus:ring-[#B45322]/20"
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
                        className="w-full rounded-xl border border-[#E4D5C8] bg-white px-4 py-3 text-sm text-[#1C1B19] placeholder-[#8A7F76] transition-colors focus:border-[#B45322] focus:outline-none focus:ring-2 focus:ring-[#B45322]/20"
                        placeholder="Tu contraseña"
                      />
                    </div>
                  )}
                </div>

                <button
                  disabled={loading}
                  className="mt-6 w-full rounded-xl bg-[#B45322] py-4 text-base font-semibold text-white shadow-[0_10px_24px_rgba(180,83,34,0.28)] transition-all hover:bg-[#9A4520] hover:shadow-[0_12px_28px_rgba(180,83,34,0.34)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (recuperando ? "Enviando..." : "Entrando...") : (recuperando ? "Enviar enlace" : "Entrar y costear")}
                </button>
                <p className="mt-3 text-center text-xs text-[#8A7F76]">Tu cocina, con números claros.</p>

                <button
                  type="button"
                  onClick={() => {
                    setRecuperando((prev) => !prev);
                    setError("");
                    setMensaje("");
                  }}
                  className="mt-4 w-full text-center text-sm font-medium text-[#B45322] hover:underline"
                >
                  {recuperando ? "Volver a entrar" : "¿Olvidaste tu contraseña?"}
                </button>

                <p className="mt-4 text-center text-sm text-[#6B6560]">
                  ¿No tienes cuenta?{" "}
                  <button
                    type="button"
                    onClick={() => router.push("/register")}
                    className="font-medium text-[#B45322] hover:underline"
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
