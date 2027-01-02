"use client";

import { useMemo, useState } from "react";
import { formatCOP } from "@/lib/utils";
import {
  costoConRendimiento,
  IngredienteSubreceta,
  ItemSubreceta,
  UNIDADES_SUBRECETA,
} from "@/lib/subrecetas";

type Props = {
  ingredients: IngredienteSubreceta[];
  items: ItemSubreceta[];
  onItemsChange: (items: ItemSubreceta[]) => void;
  nombre: string;
  onNombreChange: (valor: string) => void;
  porciones: string;
  onPorcionesChange: (valor: string) => void;
  pesoPorcion: string;
  onPesoPorcionChange: (valor: string) => void;
  procedimiento: string;
  onProcedimientoChange: (valor: string) => void;
  alergenos: string;
  onAlergenosChange: (valor: string) => void;
  pcc: string;
  onPccChange: (valor: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  error: string | null;
  textoBoton: string;
};

const campo = "w-full px-4 py-2.5 border border-[#E8E4DF] rounded-xl bg-white";

export default function FormularioSubreceta({
  ingredients,
  items,
  onItemsChange,
  nombre,
  onNombreChange,
  porciones,
  onPorcionesChange,
  pesoPorcion,
  onPesoPorcionChange,
  procedimiento,
  onProcedimientoChange,
  alergenos,
  onAlergenosChange,
  pcc,
  onPccChange,
  onSubmit,
  loading,
  error,
  textoBoton,
}: Props) {
  const [busqueda, setBusqueda] = useState("");
  const [abierto, setAbierto] = useState(false);
  const [seleccionado, setSeleccionado] = useState<IngredienteSubreceta | null>(null);
  const [cantidad, setCantidad] = useState("");
  const [unidad, setUnidad] = useState("g");
  const [tipoUso, setTipoUso] = useState<"crudo" | "limpio">("crudo");

  const filtrados = ingredients.filter((item) =>
    item.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())
  );
  const costoTotal = items.reduce((total, item) => total + item.costo, 0);
  const costoPorcion = costoTotal / (Number(porciones) || 1);

  const agregar = () => {
    if (!seleccionado || !cantidad) return;
    const nuevo: ItemSubreceta = {
      ingredient_id: seleccionado.id,
      nombre: seleccionado.nombre,
      cantidad: Number(cantidad),
      unidad,
      tipo_uso: seleccionado.rendimiento ? tipoUso : "crudo",
      costo: costoConRendimiento(seleccionado, Number(cantidad), unidad, seleccionado.rendimiento ? tipoUso : "crudo"),
    };
    onItemsChange([...items, nuevo]);
    setSeleccionado(null);
    setCantidad("");
    setBusqueda("");
    setTipoUso("crudo");
    setAbierto(false);
  };

  const actualizarItem = (index: number, cambios: Partial<ItemSubreceta>) => {
    onItemsChange(items.map((item, i) => {
      if (i !== index) return item;
      const actualizado = { ...item, ...cambios };
      const ing = ingredients.find((ingrediente) => ingrediente.id === actualizado.ingredient_id);
      if (!ing) return actualizado;
      return {
        ...actualizado,
        costo: costoConRendimiento(ing, Number(actualizado.cantidad) || 0, actualizado.unidad, actualizado.tipo_uso),
      };
    }));
  };

  const unidades = useMemo(() => {
    const extra = seleccionado?.unidad_compra;
    return extra && !UNIDADES_SUBRECETA.includes(extra as typeof UNIDADES_SUBRECETA[number])
      ? [...UNIDADES_SUBRECETA, extra]
      : [...UNIDADES_SUBRECETA];
  }, [seleccionado]);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">¿Cómo se llama?</label>
        <input required value={nombre} onChange={(e) => onNombreChange(e.target.value)} className={campo} />
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">¿Para cuántos platos alcanza?</label>
        <input type="number" min="1" value={porciones} onChange={(e) => onPorcionesChange(e.target.value)} className={campo} />
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">Peso final aproximado (g)</label>
        <input type="number" value={pesoPorcion} onChange={(e) => onPesoPorcionChange(e.target.value)} className={campo} />
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">Agregar ingrediente de Mis ingredientes</label>
        <input
          value={busqueda}
          onFocus={() => setAbierto(true)}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setSeleccionado(null);
            setAbierto(true);
          }}
          placeholder="Buscar en Mis ingredientes"
          className={campo}
        />
        {abierto && (
          <div className="border border-[#E8E4DF] rounded-xl mt-1 max-h-44 overflow-auto bg-white">
            {ingredients.length === 0 ? (
              <p className="px-3 py-2 text-sm text-[#6B6560]">Primero agrega productos en Mis ingredientes.</p>
            ) : filtrados.length === 0 ? (
              <p className="px-3 py-2 text-sm text-[#6B6560]">No hay coincidencias</p>
            ) : (
              filtrados.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => {
                    setSeleccionado(item);
                    setBusqueda(item.nombre);
                    setUnidad(item.unidad_compra === "litro" || item.unidad_compra === "ml" ? "ml" : item.unidad_compra === "unidad" || item.unidad_compra === "docena" ? "unidad" : "g");
                    setTipoUso("crudo");
                    setAbierto(false);
                  }}
                  className="block w-full text-left px-3 py-2 hover:bg-[#F6F4F1] text-sm"
                >
                  {item.nombre}{item.rendimiento ? ` · rendimiento ${item.rendimiento}%` : ""}
                </button>
              ))
            )}
          </div>
        )}
        {seleccionado && (
          <div className="mt-3 space-y-2">
            {seleccionado.rendimiento ? (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setTipoUso("crudo")} className={`px-3 py-1.5 text-sm rounded-lg ${tipoUso === "crudo" ? "bg-[#C45C26] text-white" : "bg-[#F6F4F1]"}`}>
                  Sin rendimiento
                </button>
                <button type="button" onClick={() => setTipoUso("limpio")} className={`px-3 py-1.5 text-sm rounded-lg ${tipoUso === "limpio" ? "bg-[#C45C26] text-white" : "bg-[#F6F4F1]"}`}>
                  Con rendimiento ({seleccionado.rendimiento}%)
                </button>
              </div>
            ) : null}
            <div className="flex flex-col sm:flex-row gap-2">
              <input type="number" min="0" step="any" value={cantidad} onChange={(e) => setCantidad(e.target.value)} placeholder="Cantidad" className="flex-1 px-3 py-2 border border-[#E8E4DF] rounded-xl" />
              <select value={unidad} onChange={(e) => setUnidad(e.target.value)} className="px-3 py-2 border border-[#E8E4DF] rounded-xl">
                {unidades.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <button type="button" onClick={agregar} className="px-4 py-2 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm">Agregar</button>
            </div>
          </div>
        )}
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">Qué lleva</label>
        {items.length === 0 && <p className="text-sm text-[#6B6560]">Aún no agregaste ingredientes.</p>}
        {items.map((item, index) => {
          const ing = ingredients.find((ingrediente) => ingrediente.id === item.ingredient_id);
          return (
            <div key={`${item.ingredient_id}-${index}`} className="py-3 border-b border-[#E8E4DF] space-y-2">
              <div className="flex justify-between gap-3 text-sm">
                <span className="font-medium">{item.nombre}</span>
                <span>{formatCOP(item.costo)}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={item.cantidad}
                  onChange={(e) => actualizarItem(index, { cantidad: Number(e.target.value) })}
                  className="flex-1 px-3 py-2 border border-[#E8E4DF] rounded-xl text-sm"
                />
                <select
                  value={item.unidad}
                  onChange={(e) => actualizarItem(index, { unidad: e.target.value })}
                  className="px-3 py-2 border border-[#E8E4DF] rounded-xl text-sm"
                >
                  {UNIDADES_SUBRECETA.map((opcion) => <option key={opcion} value={opcion}>{opcion}</option>)}
                  {!UNIDADES_SUBRECETA.includes(item.unidad as typeof UNIDADES_SUBRECETA[number]) && (
                    <option value={item.unidad}>{item.unidad}</option>
                  )}
                </select>
                <button type="button" onClick={() => onItemsChange(items.filter((_, i) => i !== index))} className="px-3 py-2 text-sm text-[#6B6560]">
                  Quitar
                </button>
              </div>
              {ing?.rendimiento ? (
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => actualizarItem(index, { tipo_uso: "crudo" })} className={`px-3 py-1 text-xs rounded-lg ${item.tipo_uso === "crudo" ? "bg-[#C45C26] text-white" : "bg-[#F6F4F1]"}`}>
                    Sin rendimiento
                  </button>
                  <button type="button" onClick={() => actualizarItem(index, { tipo_uso: "limpio" })} className={`px-3 py-1 text-xs rounded-lg ${item.tipo_uso === "limpio" ? "bg-[#C45C26] text-white" : "bg-[#F6F4F1]"}`}>
                    Con rendimiento ({ing.rendimiento}%)
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}
        <p className="mt-3 text-sm">Costo total: {formatCOP(costoTotal)}</p>
        <p className="text-sm">Costo por porción: {formatCOP(costoPorcion)}</p>
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">Procedimiento</label>
        <textarea value={procedimiento} onChange={(e) => onProcedimientoChange(e.target.value)} rows={4} className={campo} />
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">Alérgenos</label>
        <input type="text" value={alergenos} onChange={(e) => onAlergenosChange(e.target.value)} placeholder="Ej: Contiene lácteos, gluten" className={campo} />
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">Puntos Críticos (PCC)</label>
        <input type="text" value={pcc} onChange={(e) => onPccChange(e.target.value)} placeholder="Ej: Freír a 180°C" className={campo} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={loading} className="px-6 py-3 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl disabled:opacity-60">
        {loading ? "Guardando..." : textoBoton}
      </button>
    </form>
  );
}
