"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatCOP } from "@/lib/utils";
import { leerPremium, LIMITE_RECETAS } from "@/components/AvisoPremium";

type Receta = { id: string; nombre: string; porciones: number; costo_porcion: number; precio_venta: number | null };

export default function RecetasPage() {
  const [items, setItems] = useState<Receta[]>([]);
  const [premium, setPremium] = useState<boolean | null>(null);

  useEffect(() => {
    const load = async () => {
      const { user, premium: esPremium } = await leerPremium();
      setPremium(esPremium);
      if (!user) return;
      const { data } = await supabase
        .from("recipes")
        .select("id, nombre, porciones, costo_porcion, precio_venta")
        .eq("user_id", user.id)
        .eq("es_preparacion", false)
        .order("nombre");
      setItems(data || []);
    };
    load();
  }, []);

  const eliminar = async (id: string) => {
    await supabase.from("recipes").delete().eq("id", id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const foodCost = (r: Receta) => r.precio_venta && r.costo_porcion ? Math.round((r.costo_porcion / r.precio_venta) * 100) : 0;

  return (
    <div className="max-w-2xl">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#C45C26]">Paso 4</p>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1">Platos</h1>
          <p className="text-[#6B6560] mt-1 text-sm">Costea el plato completo. El food cost te dice si el precio está bien.</p>
          {premium === false && (
            <p className="text-sm text-[#C45C26] mt-2">{items.length} de {LIMITE_RECETAS} recetas usadas</p>
          )}
        </div>
        <a href="/dashboard/recetas/nueva" className="px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] text-sm rounded-xl text-center">+ Nueva</a>
      </div>
      <div className="bg-white border border-[#E8E4DF] rounded-2xl overflow-hidden">
        {items.length === 0 ? (
          <div className="p-8 text-center text-[#6B6560] text-sm">Aún no hay platos</div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#E8E4DF] last:border-0 gap-2">
              <div>
                <p className="font-medium">{item.nombre}</p>
                <p className="text-xs text-[#6B6560] mt-0.5">
                  {item.porciones} {item.porciones === 1 ? "porción" : "porciones"}
                </p>
                {item.precio_venta ? <p className="text-sm font-bold text-[#1C1B19] mt-1">Food cost {foodCost(item)}%</p> : null}
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <p className="text-lg font-bold text-[#1C1B19]">{formatCOP(item.costo_porcion)}</p>
                <a href={"/dashboard/recetas/" + item.id + "/editar"} className="text-sm font-medium text-[#C45C26]">Corregir</a>
                <button onClick={() => eliminar(item.id)} className="text-sm font-medium text-[#C45C26]">Quitar</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}