"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FormularioPruebaRendimiento from "@/components/FormularioPruebaRendimiento";
import { supabase } from "@/lib/supabase";
import {
  crearPrueba,
  datosPruebaVacios,
  DatosPrueba,
  IngredientePrueba,
  validarPrueba,
} from "@/lib/rendimientos";

export default function NuevaPruebaPage() {
  const router = useRouter();
  const [ingredients, setIngredients] = useState<IngredientePrueba[]>([]);
  const [datos, setDatos] = useState<DatosPrueba>(datosPruebaVacios);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("ingredients").select("id, nombre").eq("user_id", user.id).order("nombre");
      setIngredients(data || []);
    };
    load();
  }, []);

  useEffect(() => {
    if (!exito) return;
    const timer = window.setTimeout(() => {
      setExito("");
      router.push("/dashboard/rendimientos");
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [exito, router]);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const validacion = validarPrueba(datos);
    if (validacion) {
      setError(validacion);
      return;
    }

    setLoading(true);
    setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Inicia sesión para guardar la prueba.");
      setLoading(false);
      return;
    }

    const resultado = await crearPrueba(user.id, datos);
    if (resultado.error) {
      setError(resultado.error);
      setLoading(false);
      return;
    }

    setExito("Prueba creada correctamente");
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
      <h1 className="text-2xl sm:text-3xl font-semibold">Nueva prueba de rendimiento</h1>
      <p className="text-[#6B6560] text-sm mt-1 mb-6">Descubre cuánto de lo que compras realmente llega al plato.</p>
      <FormularioPruebaRendimiento
        ingredients={ingredients}
        datos={datos}
        onChange={setDatos}
        onSubmit={guardar}
        loading={loading || !!exito}
        error={error}
        textoBoton="Guardar prueba"
      />
    </div>
  );
}
