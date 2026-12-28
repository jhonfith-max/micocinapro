"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LogoLockup } from "@/components/LogoMark";

const PASOS = [
  { n: "01", titulo: "Compras reales", texto: "Registra la factura del proveedor. El costo real, no el que crees.", rot: "lg:rotate-1", nota: "¡Ojo con el proveedor!" },
  { n: "02", titulo: "Pérdidas controladas", texto: "El 30% de tu cocina se va a la basura. Cóbralo en el plato.", rot: "lg:-rotate-1", nota: "Revisar merma" },
  { n: "03", titulo: "El secreto de la casa", texto: "Controla el costo de tus salsas y bases, no solo del plato final.", rot: "lg:rotate-1", nota: "Receta de la abuela" },
  { n: "04", titulo: "Margen inteligente", texto: "Define tu Food Cost ideal y deja que el sistema calcule el precio.", rot: "lg:-rotate-1", nota: "Margen 30%" },
];

function Cinta() {
  return (
    <div 
      className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-[#FDFBF7]/80 backdrop-blur-sm border border-[#E5DEC9] shadow-sm opacity-90 z-10" 
      style={{ 
        clipPath: "polygon(2% 0, 98% 5%, 100% 100%, 0 95%)",
        transform: "rotate(-2deg)"
      }} 
    />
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
      else setError(error.message);
      return;
    }
    setMensaje("Revisa tu correo para restablecer la contraseña");
  };

  return (
    <div 
      className="min-h-screen w-full flex flex-col px-4 py-10 sm:p-8 lg:p-12 font-sans overflow-x-hidden lg:overflow-hidden" 
      style={{ 
        backgroundColor: "#F6F4F1", // Crema muy limpio
        backgroundImage: "radial-gradient(circle, #E8E4DF 1px, transparent 1px)", 
        backgroundSize: "24px 24px" 
      }}
    >
      <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=Playfair+Display:wght@400;500;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      
      <style>{`
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-15px) scale(0.99); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .drop-in { animation: dropIn .6s cubic-bezier(.2,.8,.2,1) both; }
        .paper-texture {
          background-color: #FFFFFF;
        }
      `}</style>

      {/* HEADER */}
      <div className="mt-2 mb-10 lg:mt-0 lg:mb-12 text-center flex flex-col items-center drop-in" style={{ animationDelay: "0.1s" }}>
        <div className="flex items-center gap-2 mb-6">
          <LogoLockup markClassName="h-7 w-auto" wordClassName="text-base" />
        </div>
        <h1 
          className="text-2xl sm:text-4xl lg:text-5xl leading-[1.15] max-w-4xl mx-auto" 
          style={{ fontFamily: "Playfair Display, serif", color: "#1C1B19" }}
        >
          El error que quiebra a los restaurantes no es la comida, es no saber cuánto cuesta.
        </h1>
        <p className="mt-5 text-sm text-[#6B6560] lg:hidden">Entra para seguir costeando tu carta.</p>
      </div>

      {/* CONTENEDOR DE TARJETAS */}
      <div className="flex-1 flex items-start lg:items-center w-full max-w-[1400px] mx-auto">
        <div className="w-full flex flex-col gap-8 pb-6 lg:grid lg:grid-cols-5 lg:gap-5 lg:pb-0 items-stretch">
          
          {PASOS.map((p, i) => (
            <div key={p.n} className="order-2 w-full lg:order-none lg:min-w-0 drop-in flex" style={{ animationDelay: `${i * 0.1}s` }}>
              <div 
                className={`relative w-full min-h-[340px] p-6 sm:p-7 lg:p-6 paper-texture rounded-sm flex flex-col border border-[#EBE8E0] shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:-translate-y-1.5 hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] transition-all duration-300 ease-out ${p.rot}`}
              >
                <Cinta />
                
                {/* La ÚNICA mancha de café, ubicada en el paso 02 */}
                {i === 1 && (
                  <div 
                    className="absolute w-24 h-24 rounded-full pointer-events-none opacity-[0.08] mix-blend-multiply -bottom-4 -right-4"
                    style={{ background: "radial-gradient(circle, transparent 45%, #4A2F1D 50%, transparent 55%)" }}
                  />
                )}

                <span className="absolute top-4 right-4 text-lg text-[#C45C26] opacity-80 -rotate-3" style={{ fontFamily: "Caveat, cursive" }}>
                  {p.nota}
                </span>

                <p className="text-lg font-bold text-[#1C1B19] mt-6 pr-12">{p.titulo}</p>
                <p className="mt-2 text-sm text-[#6B6560] leading-relaxed">{p.texto}</p>
                
                <div className="mt-auto pt-6 flex justify-between items-end relative z-0">
                  <p 
                    className="text-5xl lg:text-[4.5rem] leading-none font-light text-[#1C1B19] opacity-[0.06] select-none -ml-2" 
                    style={{ fontFamily: "Playfair Display, serif" }}
                  >
                    {p.n}
                  </p>
                  {/* Esquina doblada sutil */}
                  <div className="absolute bottom-0 right-0 w-7 h-7 bg-gradient-to-tl from-[#F0EDE4] to-transparent shadow-[-2px_-2px_4px_rgba(0,0,0,0.03)] rounded-tl-lg border-t border-l border-white" />
                </div>
              </div>
            </div>
          ))}

          {/* LOGIN CARD */}
          <div className="order-1 w-full lg:order-none lg:min-w-0 drop-in flex my-4 lg:my-0" style={{ animationDelay: "0.5s" }}>
            <div className="relative w-full min-h-[340px] bg-white border-2 border-[#C45C26] rounded-2xl p-6 py-8 lg:p-6 lg:pt-9 flex flex-col shadow-[0_16px_40px_rgba(196,92,38,0.16)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C45C26]">
                {recuperando ? "Recuperar acceso" : "Acceso"}
              </p>
              
              <h2 className="text-2xl font-semibold text-[#1C1B19] mt-2">{recuperando ? "Recuperar contraseña" : "Entrar a tu cocina"}</h2>
              <p className="mt-1 text-sm text-[#6B6560]">{recuperando ? "Te enviamos un enlace a tu correo." : "Ingresa y sigue costeando tu carta."}</p>
              
              {error && <p role="alert" className="mt-3 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              {mensaje && <p role="status" className="mt-3 rounded-xl border border-[#E8E4DF] bg-[#F6F4F1] px-3 py-2 text-sm text-[#C45C26]">{mensaje}</p>}
              
              <form onSubmit={recuperando ? recuperar : entrar} className="mt-5 flex-1 flex flex-col">
                <div className="space-y-4 flex-1">
                  <div>
                    <label htmlFor="login-email" className="block text-xs font-semibold text-[#1C1B19] mb-1.5">Correo electrónico</label>
                    <input 
                      id="login-email"
                      required 
                      type="email" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      autoComplete="email"
                      className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E4DF] rounded-xl text-sm text-[#1C1B19] placeholder-[#A09A8D] focus:bg-white focus:ring-2 focus:ring-[#C45C26]/20 focus:border-[#C45C26] focus:outline-none transition-colors" 
                      placeholder="chef@restaurante.com"
                    />
                  </div>
                  {!recuperando && (
                    <div>
                      <label htmlFor="login-password" className="block text-xs font-semibold text-[#1C1B19] mb-1.5">Contraseña</label>
                      <input 
                        id="login-password"
                        required 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        autoComplete="current-password"
                        className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E4DF] rounded-xl text-sm text-[#1C1B19] placeholder-[#A09A8D] focus:bg-white focus:ring-2 focus:ring-[#C45C26]/20 focus:border-[#C45C26] focus:outline-none transition-colors" 
                        placeholder="Tu contraseña"
                      />
                    </div>
                  )}
                </div>
                
                <button 
                  disabled={loading} 
                  className="mt-6 w-full py-3.5 rounded-xl text-white text-sm font-semibold transition-all bg-[#C45C26] hover:bg-[#A34B1E] shadow-[0_8px_20px_rgba(196,92,38,0.22)] disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (recuperando ? "Enviando..." : "Entrando...") : (recuperando ? "Enviar enlace" : "Entrar y costear")}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRecuperando((prev) => !prev);
                    setError("");
                    setMensaje("");
                  }}
                  className="mt-3 text-xs text-[#C45C26] hover:underline font-medium"
                >
                  {recuperando ? "Volver a entrar" : "¿Olvidaste tu contraseña?"}
                </button>
                
                <button 
                  type="button" 
                  onClick={() => router.push("/register")} 
                  className="mt-3 text-xs text-[#6B6560] hover:text-[#1C1B19] font-medium transition-colors"
                >
                  Crear cuenta nueva
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>

      {/* FOOTER */}
      <div className="mt-8 mb-6 lg:mt-8 lg:mb-0 text-center drop-in" style={{ animationDelay: "0.6s" }}>
        <p className="text-xs text-[#6B6560] font-medium">
          Deja de usar Excel. MiCocinaPro conecta tus compras con tu carta en 4 pasos.
        </p>
      </div>

    </div>
  );
}