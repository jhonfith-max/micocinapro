"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FormularioSubreceta from "@/components/FormularioSubreceta";
import { supabase } from "@/lib/supabase";
import { IngredienteSubreceta, ItemSubreceta, mapaRendimientos } from "@/lib/subrecetas";

export default function NuevaSubrecetaPage() {
  const router = useRouter();
  const [ingredients, setIngredients] = useState<IngredienteSubreceta[]>([]);
  const [items, setItems] = useState<ItemSubreceta[]>([]);
  const [nombre, setNombre] = useState("");
  const [porciones, setPorciones] = useState("1");
  const [pesoPorcion, setPesoPorcion] = useState("");
  const [procedimiento, setProcedimiento] = useState("");
  const [alergenos, setAlergenos] = useState("");
  const [pcc, setPcc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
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
      setIngredients((data || []).map((item) => ({ ...item, rendimiento: rendimientos[item.id] })));
    };
    load();
  }, []);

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

    const { data: rec, error: insertError } = await supabase.from("recipes").insert({
      user_id: user.id,
      nombre,
      porciones: Number(porciones) || 1,
      peso_porcion: Number(pesoPorcion) || null,
      instrucciones: procedimiento,
      alergenos,
      pcc,
      costo_total: costoTotal,
      costo_porcion: costoPorcion,
      es_preparacion: true,
    }).select().single();

    if (insertError || !rec) {
      setError(insertError?.message || "No se pudo guardar la sub-receta.");
      setLoading(false);
      return;
    }

    const { error: itemsError } = await supabase.from("recipe_ingredients").insert(items.map((item) => ({
      recipe_id: rec.id,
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

    setExito("Sub-receta creada correctamente");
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
      <h1 className="text-2xl font-semibold">Nueva sub-receta</h1>
      <p className="text-[#6B6560] text-sm mt-1 mb-6">Arma una salsa o guarnición y conoce cuánto cuesta cada porción.</p>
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
        textoBoton="Guardar sub-receta"
      />
    </div>
  );
}
