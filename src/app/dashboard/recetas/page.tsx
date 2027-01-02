"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { costoIngredienteEnReceta, formatCOP } from "@/lib/utils";
import { leerPremium, LIMITE_RECETAS } from "@/components/AvisoPremium";
import { CATALOGO_PLATOS, CATEGORIAS_PLATOS } from "@/lib/catalogoPlatos";

type IngCost = { precio_compra: number; cantidad_compra: number; unidad_compra: string };
type Linea = { cantidad: number; unidad: string; tipo_uso?: string; ingredients: IngCost | IngCost[] | null };
type Receta = { id: string; nombre: string; porciones: number; costo_porcion: number; precio_venta: number | null };
type Pestana = "mios" | "catalogo";

const tecla = "w-full text-left bg-white border border-[#E8E4DF] rounded-2xl p-5 shadow-[0_4px_0_0_#E8E4DF] hover:border-[#C45C26]/40 active:translate-y-1 active:shadow-none transition-all";

function ingredienteDe(value: Linea["ingredients"]) {
  if (!value) return null;
  return Array.isArray(value) ? value[0] || null : value;
}

export default function RecetasPage() {
  const router = useRouter();
  const [items, setItems] = useState<Receta[]>([]);
  const [premium, setPremium] = useState<boolean | null>(null);
  const [pestana, setPestana] = useState<Pestana>("mios");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const load = async () => {
      const { user, premium: esPremium } = await leerPremium();
      setPremium(esPremium);
      if (!user) return;
      const { data } = await supabase
        .from("recipes")
        .select("id, nombre, porciones, costo_porcion, precio_venta, recipe_ingredients(cantidad, unidad, tipo_uso, ingredients(precio_compra, cantidad_compra, unidad_compra))")
        .eq("user_id", user.id)
        .eq("es_preparacion", false)
        .order("nombre");
      setItems((data || []).map((row) => {
        const lineas = (row.recipe_ingredients || []) as Linea[];
        const total = lineas.reduce((sum, linea) => {
          const ing = ingredienteDe(linea.ingredients);
          if (!ing) return sum;
          return sum + costoIngredienteEnReceta(ing, Number(linea.cantidad), linea.unidad);
        }, 0);
        const n = row.porciones || 1;
        return {
          id: row.id,
          nombre: row.nombre,
          porciones: n,
          costo_porcion: lineas.length ? total / n : row.costo_porcion,
          precio_venta: row.precio_venta,
        };
      }));
    };
    load();
  }, []);

  const eliminar = async (id: string) => {
    await supabase.from("recipes").delete().eq("id", id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const foodCost = (r: Receta) => r.precio_venta && r.costo_porcion ? Math.round((r.costo_porcion / r.precio_venta) * 100) : 0;

  const platosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return CATALOGO_PLATOS;
    return CATALOGO_PLATOS.filter((plato) =>
      plato.nombre.toLowerCase().includes(q)
      || plato.categoria.toLowerCase().includes(q)
      || plato.ingredientes.some((ing) => ing.nombre.toLowerCase().includes(q))
    );
  }, [busqueda]);

  return (
    <div className="max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#C45C26]">Paso 4</p>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1">Platos</h1>
          <p className="text-[#6B6560] mt-1 text-sm">Costea tus recetas o parte de un plato de referencia y ajusta las cantidades.</p>
          {premium === false && (
            <p className="text-sm text-[#C45C26] mt-2">{items.length} de {LIMITE_RECETAS} recetas usadas</p>
          )}
        </div>
        <a href="/dashboard/recetas/nueva" className="px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] text-sm rounded-xl text-center shadow-[0_4px_0_0_#A34B1E] active:translate-y-1 active:shadow-none transition-all">
          + Nueva receta
        </a>
      </div>

      <div className="flex gap-2 mb-5">
        <button
          type="button"
          onClick={() => setPestana("mios")}
          className={`px-4 py-2 rounded-xl text-sm ${pestana === "mios" ? "bg-[#C45C26] text-white" : "bg-white border border-[#E8E4DF] text-[#6B6560]"}`}
        >
          Mis platos
        </button>
        <button
          type="button"
          onClick={() => setPestana("catalogo")}
          className={`px-4 py-2 rounded-xl text-sm ${pestana === "catalogo" ? "bg-[#C45C26] text-white" : "bg-white border border-[#E8E4DF] text-[#6B6560]"}`}
        >
          Catálogo de platos
        </button>
      </div>

      {pestana === "mios" ? (
        items.length === 0 ? (
          <div className="bg-white border border-[#E8E4DF] rounded-2xl p-8 text-center shadow-[0_4px_0_0_#E8E4DF]">
            <p className="font-medium">Todavía no tienes platos costeados</p>
            <p className="text-[#6B6560] text-sm mt-2">Crea una receta o elige un plato del catálogo para empezar.</p>
            <button
              type="button"
              onClick={() => setPestana("catalogo")}
              className="mt-5 px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm"
            >
              Ver catálogo de platos
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className={tecla}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="font-medium">{item.nombre}</p>
                    <p className="text-sm text-[#6B6560] mt-1">
                      {item.porciones} {item.porciones === 1 ? "porción" : "porciones"}
                      {item.precio_venta ? ` · Food cost ${foodCost(item)}%` : ""}
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <p className="text-lg font-semibold text-[#1C1B19]">{formatCOP(item.costo_porcion)}</p>
                    <a href={"/dashboard/recetas/" + item.id + "/editar"} className="text-sm font-medium text-[#C45C26]">Corregir</a>
                    <button onClick={() => eliminar(item.id)} className="text-sm font-medium text-[#C45C26]">Quitar</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div>
          <p className="text-sm text-[#6B6560] mb-3">Elige un plato. Se abre la receta con el nombre y los ingredientes sugeridos para que ajustes las cantidades.</p>
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar un plato o una categoría"
            className="w-full px-4 py-2.5 border border-[#E8E4DF] rounded-xl mb-6 bg-white"
          />
          {CATEGORIAS_PLATOS.map((categoria) => {
            const platos = platosFiltrados.filter((plato) => plato.categoria === categoria);
            if (platos.length === 0) return null;
            return (
              <section key={categoria} className="mb-6">
                <h2 className="text-sm font-semibold text-[#C45C26] mb-3">{categoria}</h2>
                <div className="space-y-3">
                  {platos.map((plato) => (
                    <button
                      key={plato.id}
                      type="button"
                      onClick={() => router.push(`/dashboard/recetas/nueva?plato=${plato.id}`)}
                      className={tecla}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium">{plato.nombre}</p>
                          <p className="text-sm text-[#6B6560] mt-1">
                            {plato.ingredientes.length} ingredientes sugeridos · {plato.porciones} {plato.porciones === 1 ? "porción" : "porciones"}
                          </p>
                        </div>
                        <span className="text-sm font-medium text-[#C45C26] shrink-0">Usar este plato</span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
          {platosFiltrados.length === 0 && (
            <p className="text-sm text-[#6B6560]">No hay platos con esa búsqueda.</p>
          )}
        </div>
      )}
    </div>
  );
}
