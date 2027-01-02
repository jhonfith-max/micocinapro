"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import FormularioSubreceta from "@/components/FormularioSubreceta";
import { supabase } from "@/lib/supabase";
import {
  costoConRendimiento,
  IngredienteSubreceta,
  ItemSubreceta,
  mapaRendimientos,
  nombreIngredienteJoin,
} from "@/lib/subrecetas";

export default function EditarSubrecetaPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id || "");

  const [ingredients, setIngredients] = useState<IngredienteSubreceta[]>([]);
  const [items, setItems] = useState<ItemSubreceta[]>([]);
  const [nombre, setNombre] = useState("");
  const [porciones, setPorciones] = useState("1");
  const [pesoPorcion, setPesoPorcion] = useState("");
  const [procedimiento, setProcedimiento] = useState("");
  const [alergenos, setAlergenos] = useState("");
  const [pcc, setPcc] = useState("");
  const [loading, setLoading] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setCargando(false);
        return;
      }
      const { data: ings } = await supabase
        .from("ingredients")
        .select("id, nombre, precio_compra, cantidad_compra, unidad_compra")
        .eq("user_id", user.id)
        .order("nombre");
      const { data: yields } = await supabase
        .from("yield_tests")
        .select("ingredient_id, porcentaje_rendimiento, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      const rendimientos = mapaRendimientos(yields);
      const lista = (ings || []).map((item) => ({ ...item, rendimiento: rendimientos[item.id] }));
      setIngredients(lista);
      const porId: Record<string, IngredienteSubreceta> = {};
      lista.forEach((ing) => { porId[ing.id] = ing; });

      const { data: rec } = await supabase.from("recipes").select("*").eq("id", id).single();
      if (rec) {
        setNombre(rec.nombre || "");
        setPorciones(String(rec.porciones || 1));
        setPesoPorcion(rec.peso_porcion ? String(rec.peso_porcion) : "");
        setProcedimiento(rec.instrucciones || "");
        setAlergenos(rec.alergenos || "");
        setPcc(rec.pcc || "");
      }

      const { data: recIngs } = await supabase
        .from("recipe_ingredients")
        .select("ingredient_id, cantidad, unidad, costo, tipo_uso, ingredients(nombre)")
        .eq("recipe_id", id);
      setItems((recIngs || []).map((linea: any) => {
        const ing = porId[linea.ingredient_id];
        const tipoUso = linea.tipo_uso === "limpio" ? "limpio" : "crudo";
        return {
          ingredient_id: linea.ingredient_id,
          nombre: ing?.nombre || nombreIngredienteJoin(linea.ingredients),
          cantidad: Number(linea.cantidad),
          unidad: linea.unidad,
          tipo_uso: tipoUso,
          costo: ing ? costoConRendimiento(ing, Number(linea.cantidad), linea.unidad, tipoUso) : Number(linea.costo) || 0,
        };
      }));
      setCargando(false);
    };
    if (id) load();
  }, [id]);

  useEffect(() => {
    if (!exito) return;
    const timer = window.setTimeout(() => {
      setExito("");
      router.push("/dashboard/subrecetas");
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [exito, router]);

  const costoTotal = items.reduce((total, item) => total + item.costo, 0);
  const costoPorcion = costoTotal / (Number(porciones) || 1);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Inicia sesión para guardar la sub-receta.");
      setLoading(false);
      return;
    }
    if (items.length === 0) {
      setError("Agrega al menos un ingrediente de Mis ingredientes.");
      setLoading(false);
      return;
    }

    const { error: updateError } = await supabase.from("recipes").update({
      nombre,
      porciones: Number(porciones) || 1,
      peso_porcion: Number(pesoPorcion) || null,
      instrucciones: procedimiento,
      alergenos,
      pcc,
      costo_total: costoTotal,
      costo_porcion: costoPorcion,
    }).eq("id", id).eq("user_id", user.id);

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    const { error: deleteError } = await supabase.from("recipe_ingredients").delete().eq("recipe_id", id);
    if (deleteError) {
      setError(deleteError.message);
      setLoading(false);
      return;
    }

    const { error: itemsError } = await supabase.from("recipe_ingredients").insert(items.map((item) => ({
      recipe_id: id,
      ingredient_id: item.ingredient_id,
      cantidad: item.cantidad,
      unidad: item.unidad,
      costo: item.costo,
      tipo_uso: item.tipo_uso,
    })));

    if (itemsError) {
      setError(itemsError.message);
      setLoading(false);
      return;
    }

    setExito("Sub-receta actualizada");
    setLoading(false);
  };

  return (
    <div className="max-w-2xl">
      {exito && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-800 shadow-lg"
        >
          {exito}
        </div>
      )}
      <h1 className="text-2xl font-semibold">Corregir sub-receta</h1>
      <p className="text-[#6B6560] text-sm mt-1 mb-6">Ajusta ingredientes, cantidades y el costo de esta salsa o guarnición.</p>
      {cargando ? (
        <p className="text-[#6B6560]">Cargando...</p>
      ) : (
        <FormularioSubreceta
          ingredients={ingredients}
          items={items}
          onItemsChange={setItems}
          nombre={nombre}
          onNombreChange={setNombre}
          porciones={porciones}
          onPorcionesChange={setPorciones}
          pesoPorcion={pesoPorcion}
          onPesoPorcionChange={setPesoPorcion}
          procedimiento={procedimiento}
          onProcedimientoChange={setProcedimiento}
          alergenos={alergenos}
          onAlergenosChange={setAlergenos}
          pcc={pcc}
          onPccChange={setPcc}
          onSubmit={guardar}
          loading={loading || !!exito}
          error={error}
          textoBoton="Guardar cambios"
        />
      )}
    </div>
  );
}
