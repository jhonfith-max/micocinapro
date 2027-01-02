"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { formatCOP } from "@/lib/utils";

const ALERGENOS_BASE = [
  "Gluten",
  "Lácteos",
  "Huevo",
  "Frutos secos",
  "Soya",
  "Pescado",
  "Mariscos",
  "Sésamo",
  "Sulfitos",
];

export default function EditarIngredientePage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id || "");
  const [nombre, setNombre] = useState("");
  const [unidad, setUnidad] = useState("kg");
  const [cantidad, setCantidad] = useState("1");
  const [precio, setPrecio] = useState("");
  const [precioOriginal, setPrecioOriginal] = useState(0);
  const [precioAnterior, setPrecioAnterior] = useState<number | null>(null);
  const [proveedor, setProveedor] = useState("");
  const [alergenos, setAlergenos] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("ingredients").select("*").eq("id", id).single();
      if (data) {
        setNombre(data.nombre);
        setUnidad(data.unidad_compra);
        setCantidad(String(data.cantidad_compra));
        setPrecio(String(data.precio_compra || data.precio_por_unidad));
        setPrecioOriginal(Number(data.precio_compra || data.precio_por_unidad) || 0);
        setPrecioAnterior(data.precio_anterior ?? null);
        setProveedor(data.proveedor || "");
        setAlergenos(
          String(data.alergenos || "")
            .split(",")
            .map((item: string) => item.trim())
            .filter(Boolean)
        );
      }
    };
    if (id) load();
  }, [id]);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const qty = parseFloat(cantidad) || 1;
    const price = parseFloat(precio) || 0;
    const cambios: Record<string, unknown> = {
      nombre: nombre.trim().toLowerCase(),
      unidad_compra: unidad,
      cantidad_compra: qty,
      precio_compra: price,
      precio_por_unidad: price / qty,
      proveedor: proveedor.trim() || null,
      alergenos: alergenos.join(", ") || null,
    };
    if (precioOriginal !== price) cambios.precio_anterior = precioOriginal;

    let { error: updateError } = await supabase.from("ingredients").update(cambios).eq("id", id);
    if (updateError && /proveedor|alergenos|precio_anterior/i.test(updateError.message)) {
      const { proveedor: _p, alergenos: _a, precio_anterior: _pa, ...basico } = cambios;
      const retry = await supabase.from("ingredients").update(basico).eq("id", id);
      updateError = retry.error;
    }
    if (updateError) { setError(updateError.message); setLoading(false); return; }
    router.push("/dashboard/ingredientes");
  };

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">Corregir producto</h1>
      <form onSubmit={guardar} className="bg-white border border-[#E8E4DF] rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">¿Cómo se llama?</label>
          <input required value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full px-4 py-3 border border-[#E8E4DF] rounded-xl" />
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">¿En qué lo compras?</label>
          <select value={unidad} onChange={(e) => setUnidad(e.target.value)} className="w-full px-4 py-3 border border-[#E8E4DF] rounded-xl">
            <option value="kg">kg</option>
            <option value="g">g</option>
            <option value="litro">litro</option>
            <option value="ml">ml</option>
            <option value="libra">libra</option>
            <option value="unidad">unidad</option>
            <option value="docena">docena</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">¿Cuánto trae la presentación?</label>
          <input required type="number" value={cantidad} onChange={(e) => setCantidad(e.target.value)} className="w-full px-4 py-3 border border-[#E8E4DF] rounded-xl" />
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">¿Cuánto pagas?</label>
          <input required type="number" value={precio} onChange={(e) => setPrecio(e.target.value)} className="w-full px-4 py-3 border border-[#E8E4DF] rounded-xl" />
          {precioAnterior != null && Number(precioAnterior) > 0 && (
            <p className="mt-1 text-xs text-[#6B6560]">Precio anterior: {formatCOP(Number(precioAnterior))}</p>
          )}
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Proveedor (opcional)</label>
          <input value={proveedor} onChange={(e) => setProveedor(e.target.value)} className="w-full px-4 py-3 border border-[#E8E4DF] rounded-xl" />
        </div>
        <div>
          <p className="block text-sm text-[#6B6560] mb-2">Alérgenos (opcional)</p>
          <div className="flex flex-wrap gap-2">
            {ALERGENOS_BASE.map((alergeno) => {
              const activo = alergenos.includes(alergeno);
              return (
                <button
                  key={alergeno}
                  type="button"
                  onClick={() =>
                    setAlergenos((prev) =>
                      prev.includes(alergeno) ? prev.filter((item) => item !== alergeno) : [...prev, alergeno]
                    )
                  }
                  className={`rounded-full border px-3 py-1 text-xs ${
                    activo ? "border-[#C45C26] bg-[#C45C26]/10 text-[#C45C26]" : "border-[#E8E4DF] text-[#6B6560]"
                  }`}
                >
                  {alergeno}
                </button>
              );
            })}
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="w-full sm:w-auto px-6 py-3.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl">{loading ? "Guardando..." : "Guardar"}</button>
      </form>
    </div>
  );
}
