"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const PLANTILLA = "nombre;unidad;precio;cantidad\r\ncebolla;kg;7000;1\r\n";

function precioPorUnidad(precio: number, cantidad: number) {
  if (!cantidad) return precio;
  return precio / cantidad;
}

function limpiarCelda(value: string) {
  return value.replace(/\uFEFF/g, "").trim();
}

function numero(value: string) {
  const limpio = limpiarCelda(value).replace(/\s/g, "");
  if (!limpio) return NaN;
  if (limpio.includes(",") && !limpio.includes(".")) return Number(limpio.replace(",", "."));
  return Number(limpio.replace(/,/g, ""));
}

function parsearPlantilla(text: string) {
  const limpio = text.replace(/\uFEFF/g, "");
  const lines = limpio.split(/\r?\n/).filter((l) => limpiarCelda(l));
  if (lines.length === 0) return { error: "El archivo está vacío.", filas: [] as { nombre: string; unidad: string; precio: number; cantidad: number }[] };
  const headerLine = lines[0].replace(/\uFEFF/g, "");
  const semis = (headerLine.match(/;/g) || []).length;
  const commas = (headerLine.match(/,/g) || []).length;
  const sep = semis > 0 && semis >= commas ? ";" : ",";
  const headers = headerLine.split(sep).map((h) => limpiarCelda(h).toLowerCase());
  const requeridas = ["nombre", "unidad", "precio", "cantidad"] as const;
  const idx = Object.fromEntries(requeridas.map((k) => [k, headers.indexOf(k)])) as Record<(typeof requeridas)[number], number>;
  if (requeridas.some((k) => idx[k] < 0)) {
    return { error: "La plantilla debe incluir las columnas nombre, unidad, precio y cantidad.", filas: [] };
  }
  const filas = lines.slice(1).map((line) => {
    const cols = line.split(sep).map(limpiarCelda);
    return {
      nombre: cols[idx.nombre] || "",
      unidad: cols[idx.unidad] || "kg",
      precio: numero(cols[idx.precio] || ""),
      cantidad: numero(cols[idx.cantidad] || "") || 1,
    };
  }).filter((row) => row.nombre && !Number.isNaN(row.precio));
  return { error: null as string | null, filas };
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
      const parsed = parsearPlantilla(text);
      if (parsed.error) {
        setError(parsed.error);
        setLoading(false);
        return;
      }
      const payload = parsed.filas.map((row) => ({
        user_id: user.id,
        nombre: row.nombre,
        unidad_compra: row.unidad || "kg",
        precio_compra: row.precio,
        cantidad_compra: row.cantidad,
        precio_por_unidad: precioPorUnidad(row.precio, row.cantidad),
      }));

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
