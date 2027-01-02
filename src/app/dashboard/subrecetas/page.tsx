"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatCOP } from "@/lib/utils";
import { costoConRendimiento, mapaRendimientos } from "@/lib/subrecetas";

type IngCost = { id?: string; precio_compra: number; cantidad_compra: number; unidad_compra: string; rendimiento?: number };
type Linea = {
  cantidad: number;
  unidad: string;
  tipo_uso?: string;
  ingredient_id?: string;
  ingredients: IngCost | IngCost[] | null;
};
type Sub = { id: string; nombre: string; porciones: number; costo_porcion: number; costo_total: number };

function ingredienteDe(value: Linea["ingredients"]) {
  if (!value) return null;
  return Array.isArray(value) ? value[0] || null : value;
}

export default function SubrecetasPage() {
  const [items, setItems] = useState<Sub[]>([]);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: yields } = await supabase
        .from("yield_tests")
        .select("ingredient_id, porcentaje_rendimiento, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      const rendimientos = mapaRendimientos(yields);
      const { data } = await supabase
        .from("recipes")
        .select("id, nombre, porciones, recipe_ingredients(ingredient_id, cantidad, unidad, tipo_uso, ingredients(id, precio_compra, cantidad_compra, unidad_compra))")
        .eq("user_id", user.id)
        .eq("es_preparacion", true)
        .order("nombre");
      setItems((data || []).map((row) => {
        const lineas = (row.recipe_ingredients || []) as Linea[];
        const total = lineas.reduce((sum, linea) => {
          const ing = ingredienteDe(linea.ingredients);
          if (!ing) return sum;
          const ingredientId = linea.ingredient_id || ing.id || "";
          return sum + costoConRendimiento(
            { ...ing, id: ingredientId, nombre: "", rendimiento: rendimientos[ingredientId] },
            Number(linea.cantidad),
            linea.unidad,
            linea.tipo_uso === "limpio" ? "limpio" : "crudo",
          );
        }, 0);
        const n = row.porciones || 1;
        return { id: row.id, nombre: row.nombre, porciones: n, costo_total: total, costo_porcion: total / n };
      }));
    };
    load();
  }, []);

  const eliminar = async (id: string) => {
    const { error: deleteError } = await supabase.from("recipes").delete().eq("id", id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
    setEliminandoId(null);
    setError(null);
  };

  return (
    <div className="max-w-2xl">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#C45C26]">Paso 3</p>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1">Salsas y fondos</h1>
          <p className="text-[#6B6560] mt-1 text-sm">Arma salsas y bases. Su costo se suma solo en el plato.</p>
        </div>
        <a href="/dashboard/subrecetas/nueva" className="px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] text-sm rounded-xl text-center">+ Nueva</a>
      </div>
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <div className="bg-white border border-[#E8E4DF] rounded-2xl overflow-hidden">
        {items.length === 0 ? (
          <div className="p-8 text-center text-[#6B6560] text-sm">Aún no hay sub-recetas</div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#E8E4DF] last:border-0 gap-2">
              <div>
                <p className="font-medium">{item.nombre}</p>
                <p className="text-xs text-[#6B6560] mt-0.5">alcanza para {item.porciones} {item.porciones === 1 ? "plato" : "platos"}</p>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="sm:text-right">
                  <p className="text-lg font-bold text-[#1C1B19]">{formatCOP(item.costo_porcion)}</p>
                  <p className="text-xs text-[#6B6560]">Total {formatCOP(item.costo_total)}</p>
                </div>
                {eliminandoId === item.id ? (
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-[#6B6560]">¿Quitar esta sub-receta?</p>
                    <button onClick={() => eliminar(item.id)} className="text-sm font-medium text-[#C45C26]">Sí, quitar</button>
                    <button onClick={() => setEliminandoId(null)} className="text-sm text-[#6B6560]">Cancelar</button>
                  </div>
                ) : (
                  <>
                    <a href={"/dashboard/subrecetas/" + item.id} className="text-sm font-medium text-[#C45C26]">Corregir</a>
                    <button onClick={() => setEliminandoId(item.id)} className="text-sm font-medium text-[#C45C26]">Quitar</button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      <a href="/dashboard/recetas/nueva" className="block mt-6 bg-[#F6F4F1] border border-[#E8E4DF] rounded-2xl p-5">
        <p className="text-sm text-[#C45C26]">Siguiente</p>
        <p className="font-medium">Ya puedes costear el plato.</p>
      </a>
    </div>
  );
}
