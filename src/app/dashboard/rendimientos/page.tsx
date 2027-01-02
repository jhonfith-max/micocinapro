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

const tecla = "group bg-white border border-[#E8E4DF] rounded-2xl p-5 shadow-[0_4px_0_0_#E8E4DF] transition-all";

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
  const [activaId, setActivaId] = useState<string | null>(null);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const eliminar = async (id: string) => {
    const { error: deleteError } = await supabase.from("yield_tests").delete().eq("id", id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setTests((prev) => prev.filter((prueba) => prueba.id !== id));
    setEliminandoId(null);
    setActivaId(null);
    setError(null);
  };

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
          <p className="text-xs uppercase tracking-widest text-[#C45C26]">Paso 2</p>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1">Pruebas de rendimiento</h1>
          <p className="text-[#6B6560] text-sm mt-1">Aquí ves cuánto de cada producto llega de verdad al plato, después de limpiar, cocinar o porcionar.</p>
        </div>
        <button
          onClick={() => router.push("/dashboard/rendimientos/nueva")}
          className="px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm self-start shadow-[0_4px_0_0_#A34B1E] active:translate-y-1 active:shadow-none transition-all"
        >
          + Nueva prueba
        </button>
      </div>
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      {loading && <p className="text-[#6B6560]">Cargando tus pruebas...</p>}
      {!loading && tests.length === 0 && (
        <div className="bg-white border border-[#E8E4DF] rounded-2xl p-8 text-center shadow-[0_4px_0_0_#E8E4DF]">
          <p className="font-medium">Todavía no tienes pruebas de rendimiento</p>
          <p className="text-[#6B6560] text-sm mt-2">Haz la primera para saber cuánto se pierde y cuánto llega al plato.</p>
          <button
            onClick={() => router.push("/dashboard/rendimientos/nueva")}
            className="mt-5 px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm"
          >
            Crear prueba de rendimiento
          </button>
        </div>
      )}
      <div className="space-y-3">
        {tests.map((prueba) => {
          const mostrarAcciones = activaId === prueba.id || eliminandoId === prueba.id;
          const rendimiento = Number(prueba.porcentaje_rendimiento) || 0;
          return (
            <div
              key={prueba.id}
              className={tecla}
              onClick={() => setActivaId(prueba.id)}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium capitalize">{nombreProducto(prueba.ingredients)}</p>
                  {prueba.notas && <p className="text-sm text-[#6B6560] mt-1">{prueba.notas}</p>}
                  <p className="text-sm text-[#6B6560] mt-2">
                    De {formatearGramos(Number(prueba.peso_inicial) || 0)} llegan al plato {formatearGramos(Number(prueba.peso_final) || 0)} · Rendimiento {formatearPorcentaje(rendimiento)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-[#6B6560]">Rendimiento real</p>
                  <p className="text-2xl font-semibold text-[#1C1B19]">{formatearPorcentaje(rendimiento)}</p>
                </div>
              </div>
              <div
                className={`flex flex-wrap items-center gap-3 overflow-hidden transition-all ${
                  mostrarAcciones
                    ? "mt-3 max-h-20 opacity-100"
                    : "mt-0 max-h-0 opacity-0 pointer-events-none group-hover:mt-3 group-hover:max-h-20 group-hover:opacity-100 group-hover:pointer-events-auto"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {eliminandoId === prueba.id ? (
                  <>
                    <p className="text-sm text-[#6B6560]">¿Quieres quitar esta prueba?</p>
                    <button onClick={() => eliminar(prueba.id)} className="text-sm font-medium text-[#C45C26]">Sí, quitar</button>
                    <button onClick={() => setEliminandoId(null)} className="text-sm text-[#6B6560]">Cancelar</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => router.push(`/dashboard/rendimientos/${prueba.id}`)} className="text-sm font-medium text-[#C45C26]">
                      Editar
                    </button>
                    <button onClick={() => setEliminandoId(prueba.id)} className="text-sm font-medium text-[#C45C26]">
                      Quitar
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function RendimientosPage() {
  return (
    <Suspense fallback={<p className="text-[#6B6560]">Cargando tus pruebas...</p>}>
      <ListaPruebas />
    </Suspense>
  );
}
