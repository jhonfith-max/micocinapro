"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const PLANTILLA = "nombre;unidad;precio;cantidad\r\ncebolla;kg;7000;1\r\n";

function precioPorUnidad(precio: number, cantidad: number) {
  if (!cantidad) return precio;
  return precio / cantidad;
}

function columnas(line: string) {
  const sep = line.includes(";") ? ";" : ",";
  return line.split(sep).map((c) => c.trim());
}

function descargarPlantilla() {
  const blob = new Blob(["\uFEFF" + PLANTILLA], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "plantilla-ingredientes.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function PlantillaIngredientesPage() {
  const router = useRouter();
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file: File) => {
    setLoading(true);
    setError(null);
    setMensaje(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("No hay sesion activa");
        setLoading(false);
        return;
      }
      const text = await file.text();
      const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
      const rows = lines.slice(1);
      const payload = rows.map((line) => {
        const [nombre, unidad, precio, cantidad] = columnas(line);
        const precioCompra = Number(String(precio).replace(",", "."));
        const cantidadCompra = Number(String(cantidad).replace(",", ".")) || 1;
        return {
          user_id: user.id,
          nombre,
          unidad_compra: unidad || "kg",
          precio_compra: precioCompra,
          cantidad_compra: cantidadCompra,
          precio_por_unidad: precioPorUnidad(precioCompra, cantidadCompra),
        };
      }).filter((row) => row.nombre && !Number.isNaN(row.precio_compra));

      if (payload.length === 0) {
        setError("No encontre ingredientes. Revisa que el archivo tenga nombre, unidad, precio y cantidad.");
        setLoading(false);
        return;
      }

      const { error: insertError } = await supabase.from("ingredients").insert(payload);
      if (insertError) setError(insertError.message);
      else {
        setMensaje("Se cargaron " + payload.length + " ingredientes.");
        setTimeout(() => router.push("/dashboard/ingredientes"), 800);
      }
    } catch {
      setError("No se pudo leer el archivo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl">
      <p className="text-sm text-[#C45C26] font-medium">Paso 1 de 4</p>
      <h1 className="text-2xl font-bold mb-2">Plantilla de ingredientes</h1>
      <p className="text-[#6B6560] mb-6">
        Descarga la plantilla, llenala en Excel y subela. Una fila por producto.
      </p>
      <a href="/dashboard/ingredientes" className="text-sm text-[#6B6560]">Volver</a>
      <div className="bg-white border border-[#E8E4DF] rounded-xl p-6 mt-4 space-y-4">
        <p className="text-sm text-[#1C1B19]">
          Columnas, separadas por punto y coma: nombre; unidad; precio; cantidad. Unidad: kg, g, litro, ml o unidad.
        </p>
        <p className="text-sm text-[#6B6560]">
          La plantilla trae una fila de ejemplo (cebolla). Borrala o cambiala antes de subir, si no se carga como ingrediente.
        </p>
        <p className="text-sm text-[#6B6560]">
          En Excel guarda el archivo como CSV delimitado por punto y coma. El punto y coma y la coma tambien se aceptan al subir.
        </p>
        <button
          type="button"
          onClick={descargarPlantilla}
          className="px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] text-sm rounded-xl"
        >
          Descargar plantilla
        </button>
        <input
          type="file"
          accept=".csv,text/csv"
          disabled={loading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
          className="block w-full text-sm"
        />
        {loading && <p className="text-sm text-[#6B6560]">Cargando...</p>}
        {mensaje && <p className="text-sm text-[#C45C26]">{mensaje}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}
