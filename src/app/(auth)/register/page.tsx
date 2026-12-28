"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LogoLockup } from "@/components/LogoMark";

type Fortaleza = {
  nivel: 0 | 1 | 2 | 3;
  etiqueta: string;
  barra: string;
  texto: string;
};

function evaluarFortaleza(password: string): Fortaleza {
  if (!password) {
    return { nivel: 0, etiqueta: "", barra: "bg-[#E8E4DF]", texto: "text-[#6B6560]" };
  }

  let puntos = 0;
  if (password.length >= 6) puntos += 1;
  if (password.length >= 8) puntos += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) puntos += 1;
  if (/\d/.test(password)) puntos += 1;
  if (/[^A-Za-z0-9]/.test(password)) puntos += 1;

  if (password.length < 6 || puntos <= 2) {
    return { nivel: 1, etiqueta: "Débil", barra: "bg-red-500", texto: "text-red-600" };
  }
  if (puntos <= 3) {
    return { nivel: 2, etiqueta: "Media", barra: "bg-amber-500", texto: "text-amber-700" };
  }
  return { nivel: 3, etiqueta: "Fuerte", barra: "bg-emerald-600", texto: "text-emerald-700" };
}

function mensajeAmigable(error: string) {
  const texto = error.toLowerCase();
  if (texto.includes("already") || texto.includes("registered") || texto.includes("exists")) {
    return "Este correo ya tiene una cuenta. Inicia sesión para continuar.";
  }
  if (texto.includes("invalid") && texto.includes("email")) {
    return "Revisa que el correo esté bien escrito.";
  }
  if (texto.includes("password") && (texto.includes("least") || texto.includes("short") || texto.includes("weak"))) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (texto.includes("rate") || texto.includes("limit") || texto.includes("too many")) {
    return "Hubo demasiados intentos. Espera un momento y vuelve a probar.";
  }
  if (texto.includes("network") || texto.includes("fetch")) {
    return "No pudimos conectar. Revisa tu internet e inténtalo de nuevo.";
  }
  return "No pudimos crear la cuenta. Revisa los datos e inténtalo de nuevo.";
}

export default function RegisterPage() {
  const router = useRouter();
  const [restaurante, setRestaurante] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [verPassword, setVerPassword] = useState(false);
  const [verConfirmacion, setVerConfirmacion] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const fortaleza = useMemo(() => evaluarFortaleza(password), [password]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace("/dashboard");
    });
  }, [router]);

  const registrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    const nombreRestaurante = restaurante.trim();
    const correo = email.trim();

    if (nombreRestaurante.length < 2) {
      setError("Escribe el nombre de tu restaurante.");
      return;
    }
    if (!correo.includes("@")) {
      setError("Revisa que el correo esté bien escrito.");
      return;
    }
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
      email: correo,
      password,
      options: {
        data: { nombre_restaurante: nombreRestaurante },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });

    if (signUpError) {
      setLoading(false);
      setError(mensajeAmigable(signUpError.message));
      return;
    }

    if (data.user && data.session) {
      await supabase
        .from("profiles")
        .update({ nombre_restaurante: nombreRestaurante })
        .eq("id", data.user.id);
      router.push("/dashboard");
      return;
    }

    setLoading(false);
    setMensaje("Revisa tu correo para confirmar la cuenta. Después podrás entrar a tu cocina.");
  };

  const campo =
    "w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E4DF] rounded-xl text-sm text-[#1C1B19] placeholder-[#A09A8D] focus:bg-white focus:ring-2 focus:ring-[#C45C26]/20 focus:border-[#C45C26] focus:outline-none transition-colors";

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center px-4 py-10 sm:px-6 font-sans"
      style={{
        backgroundColor: "#F6F4F1",
        backgroundImage: "radial-gradient(circle, #E8E4DF 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="w-full max-w-[440px]">
        <div className="flex justify-center mb-8">
          <Link href="/" className="hover:opacity-80 transition-opacity" aria-label="Ir al inicio">
            <LogoLockup markClassName="h-8 w-auto" wordClassName="text-lg" />
          </Link>
        </div>

        <div className="bg-white border border-[#E8E4DF] rounded-2xl px-6 py-8 sm:px-8 shadow-[0_12px_40px_rgba(28,27,25,0.06)]">
          <div className="mb-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C45C26]">Crear cuenta</p>
            <h1
              className="mt-2 text-3xl leading-tight text-[#1C1B19]"
              style={{ fontFamily: "Playfair Display, serif" }}
            >
              Empieza a costear
            </h1>
            <p className="mt-2 text-sm text-[#6B6560] leading-relaxed">
              Costea tu carta en minutos. Compras, mermas y food cost en un solo lugar.
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {mensaje && (
            <div role="status" className="mb-5 rounded-xl border border-[#E8E4DF] bg-[#F6F4F1] px-4 py-3 text-sm text-[#C45C26]">
              {mensaje}
            </div>
          )}

          <form onSubmit={registrar} className="space-y-4">
            <div>
              <label htmlFor="restaurante" className="block text-xs font-semibold text-[#1C1B19] mb-1.5">
                Nombre del restaurante
              </label>
              <input
                id="restaurante"
                required
                value={restaurante}
                onChange={(e) => setRestaurante(e.target.value)}
                className={campo}
                placeholder="Ej. Casa Oliva"
                autoComplete="organization"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#1C1B19] mb-1.5">
                Correo electrónico
              </label>
              <input
                id="email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={campo}
                placeholder="chef@restaurante.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-[#1C1B19] mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="password"
                  required
                  minLength={6}
                  type={verPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={campo + " pr-16"}
                  placeholder="Mínimo 6 caracteres"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setVerPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B6560] hover:text-[#1C1B19]"
                >
                  {verPassword ? "Ocultar" : "Ver"}
                </button>
              </div>
              {password && (
                <div className="mt-2">
                  <div className="flex gap-1.5">
                    {[1, 2, 3].map((paso) => (
                      <span
                        key={paso}
                        className={
                          "h-1.5 flex-1 rounded-full " +
                          (fortaleza.nivel >= paso ? fortaleza.barra : "bg-[#E8E4DF]")
                        }
                      />
                    ))}
                  </div>
                  <p className={"mt-1.5 text-xs font-medium " + fortaleza.texto}>
                    Fortaleza: {fortaleza.etiqueta}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmacion" className="block text-xs font-semibold text-[#1C1B19] mb-1.5">
                Confirmar contraseña
              </label>
              <div className="relative">
                <input
                  id="confirmacion"
                  required
                  minLength={6}
                  type={verConfirmacion ? "text" : "password"}
                  value={confirmacion}
                  onChange={(e) => setConfirmacion(e.target.value)}
                  className={campo + " pr-16"}
                  placeholder="Repite tu contraseña"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setVerConfirmacion((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B6560] hover:text-[#1C1B19]"
                >
                  {verConfirmacion ? "Ocultar" : "Ver"}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full py-4 mt-3 rounded-xl text-white text-base font-semibold bg-[#C45C26] hover:bg-[#A34B1E] shadow-[0_10px_24px_rgba(196,92,38,0.28)] hover:shadow-[0_12px_28px_rgba(196,92,38,0.34)] disabled:opacity-70 disabled:cursor-not-allowed transition-all"
            >
              {loading ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6B6560]">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="font-medium text-[#C45C26] hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
