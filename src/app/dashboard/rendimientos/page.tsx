"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { formatearGramos, formatearPorcentaje } from "@/lib/rendimientos";

type YieldTest = {
  id: string;
  ingredient_id: string;
  peso_inicial: number;
  peso_final: number;
  porcentaje_rendimiento: number;
  porcentaje_merma: number | null;
  notas: string | null;
  ingredients: { nombre: string } | { nombre: string }[] | null;
};

const nombreProducto = (ingredients: YieldTest["ingredients"]) => {
  if (!ingredients) return "Producto";
  if (Array.isArray(ingredients)) return ingredients[0]?.nombre || "Producto";
  return ingredients.nombre || "Producto";
};

function ListaPruebas() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tests, setTests] = useState<YieldTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [exito, setExito] = useState("");

  useEffect(() => {
    const aviso = searchParams.get("aviso");
    if (aviso === "creada") setExito("Prueba creada correctamente");
    if (aviso === "actualizada") setExito("Prueba actualizada");
  }, [searchParams]);

  useEffect(() => {
    if (!exito) return;
    const timer = window.setTimeout(() => {
      setExito("");
      router.replace("/dashboard/rendimientos");
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [exito, router]);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from("yield_tests")
        .select("id, ingredient_id, peso_inicial, peso_final, porcentaje_rendimiento, porcentaje_merma, notas, ingredients(nombre)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setTests((data || []) as YieldTest[]);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="max-w-3xl">
      {exito && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-800 shadow-lg"
        >
          {exito}
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold">Pruebas de rendimiento</h1>
          <p className="text-[#6B6560] text-sm mt-1">Mide cuánto de lo que compras realmente llega al plato.</p>
        </div>
        <button
          onClick={() => router.push("/dashboard/rendimientos/nueva")}
          className="px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm self-start"
        >
          + Nueva prueba
        </button>
      </div>
      {loading && <p className="text-[#6B6560]">Cargando...</p>}
      {!loading && tests.length === 0 && (
        <div className="bg-white border border-[#E8E4DF] rounded-2xl p-8 text-center">
          <p className="font-medium">Aún no tienes pruebas</p>
          <p className="text-[#6B6560] text-sm mt-2">Crea la primera para conocer el rendimiento real de tus productos.</p>
          <button
            onClick={() => router.push("/dashboard/rendimientos/nueva")}
            className="mt-5 px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm"
          >
            Nueva prueba de rendimiento
          </button>
        </div>
      )}
      <div className="space-y-3">
        {tests.map((prueba) => {
          const merma = prueba.porcentaje_merma ?? Math.max(0, 100 - Number(prueba.porcentaje_rendimiento || 0));
          return (
            <button
              key={prueba.id}
              onClick={() => router.push(`/dashboard/rendimientos/${prueba.id}`)}
              className="w-full bg-white border border-[#E8E4DF] rounded-2xl p-5 text-left hover:border-[#C45C26] transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium capitalize">{nombreProducto(prueba.ingredients)}</p>
                  {prueba.notas && <p className="text-sm text-[#6B6560] mt-1">{prueba.notas}</p>}
                  <p className="text-sm text-[#6B6560] mt-2">
                    Compraste {formatearGramos(Number(prueba.peso_inicial) || 0)}. Llegan al plato {formatearGramos(Number(prueba.peso_final) || 0)}.
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-[#6B6560]">Rendimiento real</p>
                  <p className="text-2xl font-semibold text-[#1C1B19]">{formatearPorcentaje(Number(prueba.porcentaje_rendimiento) || 0)}</p>
                  <p className="text-xs text-[#6B6560] mt-2">Lo que se pierde</p>
                  <p className="text-sm font-medium text-[#C45C26]">{formatearPorcentaje(merma)}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function RendimientosPage() {
  return (
    <Suspense fallback={<p className="text-[#6B6560]">Cargando...</p>}>
      <ListaPruebas />
    </Suspense>
  );
}
