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
        <label className="block text-sm text-[#6B6560] mb-1">¿Cómo se llama esta salsa o guarnición?</label>
        <input required value={nombre} onChange={(e) => onNombreChange(e.target.value)} placeholder="Ej: Salsa de la casa" className={campo} />
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">¿Para cuántos platos alcanza?</label>
        <input type="number" min="1" value={porciones} onChange={(e) => onPorcionesChange(e.target.value)} className={campo} />
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">¿Cuánto pesa al final, más o menos? (g)</label>
        <input type="number" value={pesoPorcion} onChange={(e) => onPesoPorcionChange(e.target.value)} className={campo} />
      </div>
      <div className="bg-[#F6F4F1] border border-[#E8E4DF] rounded-2xl p-4 space-y-3">
        <div>
          <label className="block text-sm font-medium text-[#1C1B19] mb-1">¿Qué ingredientes lleva?</label>
          <p className="text-sm text-[#6B6560] mb-2">Busca un producto de Mis ingredientes, indica la cantidad y agrégalo a la lista.</p>
        </div>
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
              <button type="button" onClick={agregar} className="px-4 py-2 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm">Agregar a la lista</button>
            </div>
          </div>
        )}
        <div className="pt-2">
          <p className="text-sm font-medium text-[#1C1B19] mb-3">Ingredientes de esta sub-receta</p>
          {items.length === 0 && <p className="text-sm text-[#6B6560]">Todavía no agregaste ingredientes.</p>}
          <div className="space-y-3">
            {items.map((item, index) => {
              const ing = ingredients.find((ingrediente) => ingrediente.id === item.ingredient_id);
              return (
                <div key={`${item.ingredient_id}-${index}`} className="bg-white border border-[#E8E4DF] rounded-xl p-3 space-y-2">
                  <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[minmax(0,1.4fr)_90px_90px_auto_auto] gap-2 items-center">
                    <p className="font-medium text-sm truncate">{item.nombre}</p>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.cantidad}
                      onChange={(e) => actualizarItem(index, { cantidad: Number(e.target.value) })}
                      aria-label={`Cantidad de ${item.nombre}`}
                      className="px-3 py-2 border border-[#E8E4DF] rounded-xl text-sm"
                    />
                    <select
                      value={item.unidad}
                      onChange={(e) => actualizarItem(index, { unidad: e.target.value })}
                      aria-label={`Unidad de ${item.nombre}`}
                      className="px-3 py-2 border border-[#E8E4DF] rounded-xl text-sm"
                    >
                      {UNIDADES_SUBRECETA.map((opcion) => <option key={opcion} value={opcion}>{opcion}</option>)}
                      {!UNIDADES_SUBRECETA.includes(item.unidad as typeof UNIDADES_SUBRECETA[number]) && (
                        <option value={item.unidad}>{item.unidad}</option>
                      )}
                    </select>
                    <p className="text-sm font-medium text-right">{formatCOP(item.costo)}</p>
                    <button type="button" onClick={() => onItemsChange(items.filter((_, i) => i !== index))} className="text-sm text-[#6B6560] hover:text-[#1C1B19]">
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
          </div>
          <div className="mt-4 flex flex-col sm:flex-row sm:justify-between gap-1 text-sm">
            <p>Costo total: <span className="font-medium">{formatCOP(costoTotal)}</span></p>
            <p>Costo por porción: <span className="font-medium">{formatCOP(costoPorcion)}</span></p>
          </div>
        </div>
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">¿Cómo se prepara?</label>
        <textarea value={procedimiento} onChange={(e) => onProcedimientoChange(e.target.value)} rows={4} placeholder="Escribe el paso a paso de la preparación" className={campo} />
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">¿Qué alérgenos tiene?</label>
        <input type="text" value={alergenos} onChange={(e) => onAlergenosChange(e.target.value)} placeholder="Ej: Contiene lácteos, gluten" className={campo} />
      </div>
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">¿Hay algún punto crítico de control?</label>
        <input type="text" value={pcc} onChange={(e) => onPccChange(e.target.value)} placeholder="Ej: Freír a 180°C" className={campo} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={loading} className="px-6 py-3 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl disabled:opacity-60">
        {loading ? "Guardando..." : textoBoton}
      </button>
    </form>
  );
}
