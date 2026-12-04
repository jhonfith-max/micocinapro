"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatCOP } from "@/lib/utils";

type Ingredient = { id: string; nombre: string; precio_por_unidad: number; precio_compra: number; unidad_compra: string; cantidad_compra: number };

function etiquetaUnidad(unidad: string) {
  const base = (unidad || "").toLowerCase();
  if (base === "g") return "cada gramo";
  if (base === "kg") return "cada kilogramo";
  if (base === "ml") return "cada mililitro";
  if (base === "litro" || base === "l") return "cada litro";
  if (base === "unidad") return "cada unidad";
  return "cada " + unidad;
}

function etiquetaUtil(unidad: string) {
  const base = (unidad || "").toLowerCase();
  if (base === "g") return "Gramo útil";
  if (base === "kg") return "Kilogramo útil";
  if (base === "ml") return "Mililitro útil";
  if (base === "litro" || base === "l") return "Litro útil";
  if (base === "unidad") return "Unidad útil";
  return "Útil";
}

function precioMostrado(ing: Ingredient, rendimiento: number) {
  const precio = ing.precio_por_unidad;
  const con = rendimiento > 0 && rendimiento < 100 ? precio / (rendimiento / 100) : 0;
  return { sin: Math.round(precio), con: Math.round(con) };
}

export default function IngredientesPage() {
  const [items, setItems] = useState<Ingredient[]>([]);
  const [rendimientos, setRendimientos] = useState<Record<string, number>>({});
  const [actualizando, setActualizando] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("ingredients").select("*").eq("user_id", user.id).order("nombre");
      setItems(data || []);
      const { data: tests } = await supabase.from("yield_tests").select("ingredient_id, porcentaje_rendimiento").eq("user_id", user.id);
      const mapa: Record<string, number> = {};
      (tests || []).forEach((t) => { if (t.porcentaje_rendimiento) mapa[t.ingredient_id] = t.porcentaje_rendimiento; });
      setRendimientos(mapa);
    };
    load();
  }, []);

  const eliminar = async (id: string) => {
    await supabase.from("ingredients").delete().eq("id", id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const actualizar = async () => {
    setActualizando(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: ings } = await supabase.from("ingredients").select("*").eq("user_id", user.id);
    const { data: tests } = await supabase.from("yield_tests").select("ingredient_id, porcentaje_rendimiento").eq("user_id", user.id);
    const mapa: Record<string, number> = {};
    (tests || []).forEach((t) => { if (t.porcentaje_rendimiento) mapa[t.ingredient_id] = t.porcentaje_rendimiento; });
    const porId: Record<string, Ingredient> = {};
    (ings || []).forEach((i) => { porId[i.id] = i; });
    const { data: lineas } = await supabase.from("recipe_ingredients").select("id, recipe_id, ingredient_id, cantidad, unidad");
    for (const linea of lineas || []) {
      const ing = porId[linea.ingredient_id];
      if (!ing) continue;
      const base = ing.unidad_compra.toLowerCase();
      let precio = ing.precio_por_unidad;
      if (linea.unidad === "g" && base === "kg") precio = ing.precio_por_unidad / 1000;
      if (linea.unidad === "ml" && (base === "litro" || base === "l")) precio = ing.precio_por_unidad / 1000;
      const r = mapa[ing.id] || 100;
      if (r > 0 && r < 100 && (linea.unidad === "g" || linea.unidad === "ml")) precio = precio / (r / 100);
      await supabase.from("recipe_ingredients").update({ costo: Math.round(linea.cantidad * precio) }).eq("id", linea.id);
    }
    const { data: recetas } = await supabase.from("recipes").select("id, porciones, precio_venta").eq("user_id", user.id);
    for (const receta of recetas || []) {
      const { data: sus } = await supabase.from("recipe_ingredients").select("costo").eq("recipe_id", receta.id);
      const { data: comps } = await supabase.from("recipe_components").select("costo").eq("recipe_id", receta.id);
      const total = (sus || []).reduce((s, r) => s + r.costo, 0) + (comps || []).reduce((s, r) => s + r.costo, 0);
      const n = receta.porciones || 1;
      const venta = receta.precio_venta || 0;
      await supabase.from("recipes").update({
        costo_total: Math.round(total),
        costo_porcion: Math.round(total / n),
        food_cost: venta > 0 ? Math.round(((total / n) / (venta / 1.08)) * 100) : 0,
      }).eq("id", receta.id);
    }
    setActualizando(false);
    alert("Costos actualizados.");
  };

  return (
    <div className="max-w-2xl">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#C45C26]">Paso 1</p>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1">Lo que compras</h1>
          <p className="text-[#6B6560] mt-1 text-sm">Registra lo que compras. Así sabes cuánto cuesta cada gramo.</p>
        </div>
        <a href="/dashboard/ingredientes/nuevo" className="px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] text-sm rounded-xl text-center">+ Agregar</a>
      </div>
      <div className="flex flex-wrap gap-2 mb-6">
        <a href="/dashboard/ingredientes/plantilla" className="px-4 py-2 border border-[#E8E4DF] rounded-xl text-sm">Bajar plantilla</a>
        <a href="/dashboard/ingredientes/plantilla" className="px-4 py-2 border border-[#E8E4DF] rounded-xl text-sm">Subir datos</a>
        <button onClick={actualizar} className="px-4 py-2 border border-[#E8E4DF] rounded-xl text-sm">{actualizando ? "Actualizando..." : "Actualizar costos"}</button>
      </div>
      <div className="bg-white border border-[#E8E4DF] rounded-2xl overflow-hidden">
        {items.map((ing) => {
          const g = precioMostrado(ing, rendimientos[ing.id] || 0);
          const precioCompra = ing.precio_compra ?? ing.precio_por_unidad * (ing.cantidad_compra || 1);
          return (
            <div key={ing.id} className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#E8E4DF] last:border-0 gap-2">
              <div>
                <p className="font-medium capitalize">{ing.nombre}</p>
                <p className="text-xs text-[#6B6560] mt-0.5">Compras {ing.cantidad_compra} {ing.unidad_compra} por {formatCOP(precioCompra)}</p>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="sm:text-right">
                  <p className="text-lg font-bold text-[#1C1B19]">{formatCOP(g.sin)} <span className="font-normal text-[#6B6560] text-sm">{etiquetaUnidad(ing.unidad_compra)}</span></p>
                  {rendimientos[ing.id] ? <p className="text-sm font-semibold text-[#1C1B19]">{etiquetaUtil(ing.unidad_compra)}: {formatCOP(g.con || g.sin)}</p> : null}
                </div>
                <a href={"/dashboard/ingredientes/" + ing.id + "/editar"} className="text-sm font-medium text-[#C45C26]">Corregir</a>
                <button onClick={() => eliminar(ing.id)} className="text-sm font-medium text-[#C45C26]">Quitar</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}