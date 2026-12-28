"use client";

import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

const BENEFICIOS = [
  {
    n: "01",
    titulo: "Sin Excel",
    texto: "Carga compras, recetas y precios en un solo lugar. El costo de cada plato queda calculado.",
  },
  {
    n: "02",
    titulo: "Mermas reales",
    texto: "Registra lo que se pierde al limpiar y cocinar. El food cost usa el rendimiento real.",
  },
  {
    n: "03",
    titulo: "Precio justo",
    texto: "Define tu margen y obtén un precio de venta que cubre el costo y protege la utilidad.",
  },
];

const INGREDIENTES = [
  { nombre: "Lomo de res", costo: "$8.400" },
  { nombre: "Salsa de la casa", costo: "$1.850" },
  { nombre: "Guarnición", costo: "$2.150" },
];

export default function HomePage() {
  return (
    <div
      className="min-h-screen font-sans text-[#1C1B19]"
      style={{
        backgroundColor: "#F6F4F1",
        backgroundImage: "radial-gradient(circle, #E8E4DF 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
        <BrandMark />
        <Link
          href="/login"
          className="hidden rounded-full border border-[#E8E4DF] bg-white px-4 py-2 text-sm font-medium text-[#1C1B19] shadow-sm transition-colors hover:border-[#C45C26] hover:text-[#C45C26] sm:inline-flex"
        >
          Iniciar sesión
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
        <section className="grid items-center gap-10 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pt-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C45C26]">
              Costeo para restaurantes
            </p>
            <h1
              className="mt-4 max-w-2xl text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
              style={{ fontFamily: "Playfair Display, serif" }}
            >
              Costea tu carta completa en minutos
            </h1>
            <p className="mt-3 text-sm text-[#A39E97]">
              Usado por chefs y dueños de restaurante en Colombia
            </p>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#6B6560] sm:text-lg">
              Deja de adivinar el costo de cada plato. MiCocinaPro conecta compras, mermas y recetas para que sepas el food cost y el precio de venta.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-xl bg-[#C45C26] px-7 py-3.5 text-sm font-medium text-white shadow-[0_8px_20px_rgba(196,92,38,0.22)] transition-colors hover:bg-[#A34B1E]"
              >
                Crear cuenta
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl border border-[#E8E4DF] bg-white px-7 py-3.5 text-sm font-medium text-[#1C1B19] shadow-sm transition-colors hover:bg-[#F6F4F1]"
              >
                Iniciar sesión
              </Link>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A39E97]">
              Usado por chefs que quieren saber exactamente cuánto cuesta cada plato
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E4DF] bg-white p-5 shadow-[0_16px_40px_rgba(28,27,25,0.06)] sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#E8E4DF] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C45C26]">
                  Plato costeado
                </p>
                <h2 className="mt-1 text-xl font-semibold">Lomo al trapo</h2>
                <p className="mt-1 text-sm text-[#6B6560]">1 porción · carta principal</p>
              </div>
              <span className="rounded-full bg-[#F6F4F1] px-3 py-1 text-xs font-semibold text-[#C45C26]">
                Food cost 29%
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {INGREDIENTES.map((item) => (
                <div key={item.nombre} className="flex items-center justify-between text-sm">
                  <span className="text-[#6B6560]">{item.nombre}</span>
                  <span className="font-medium">{item.costo}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-[#F6F4F1] p-4">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#6B6560]">Costo</p>
                <p className="mt-1 text-sm font-semibold sm:text-base">$12.400</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#6B6560]">Venta</p>
                <p className="mt-1 text-sm font-semibold sm:text-base">$42.000</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#6B6560]">Margen</p>
                <p className="mt-1 text-2xl font-bold leading-none text-[#1F7A4D] sm:text-3xl">71%</p>
                <span className="mt-2 inline-flex whitespace-nowrap rounded-full bg-[#1F7A4D] px-2 py-0.5 text-[10px] font-semibold text-white">
                  Margen saludable
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#6B6560]">
              El costo sale de la factura y de la merma real, no de un estimado en Excel.
            </p>
          </div>
        </section>

        <section className="mt-14 grid gap-4 sm:mt-20 sm:grid-cols-3 sm:gap-5">
          {BENEFICIOS.map((beneficio) => (
            <article
              key={beneficio.titulo}
              className="rounded-2xl border border-[#E8E4DF] bg-white p-5 shadow-[0_8px_24px_rgba(28,27,25,0.04)] sm:p-6"
            >
              <p
                className="text-3xl leading-none text-[#C45C26]/35"
                style={{ fontFamily: "Playfair Display, serif" }}
              >
                {beneficio.n}
              </p>
              <h3 className="mt-4 text-base font-semibold">{beneficio.titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B6560]">{beneficio.texto}</p>
            </article>
          ))}
        </section>

        <section className="mt-10 rounded-2xl border border-[#E8E4DF] bg-white px-6 py-10 text-center shadow-[0_8px_24px_rgba(28,27,25,0.04)] sm:mt-14 sm:px-10 sm:py-12">
          <p
            className="text-6xl font-semibold leading-none text-[#C45C26] sm:text-7xl"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            10
          </p>
          <p className="mt-3 text-xl font-semibold text-[#1C1B19] sm:text-2xl">
            Costea un plato en menos de 10 minutos
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#6B6560]">
            Carga la receta, revisa el food cost y define el precio de venta sin armar una hoja de cálculo.
          </p>
        </section>
      </main>
    </div>
  );
}
