"use client";

import { useEffect, useMemo, useState } from "react";
import {
  calcularPrueba,
  DatosPrueba,
  formatearGramos,
  formatearPorcentaje,
  IngredientePrueba,
  nuevaMerma,
} from "@/lib/rendimientos";

type Props = {
  ingredients: IngredientePrueba[];
  datos: DatosPrueba;
  onChange: (datos: DatosPrueba) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  error: string | null;
  textoBoton: string;
  extraAcciones?: React.ReactNode;
};

const campo = "w-full px-4 py-3 border border-[#E8E4DF] rounded-xl bg-white";
const etiqueta = "block text-sm text-[#6B6560] mb-1";

export default function FormularioPruebaRendimiento({
  ingredients,
  datos,
  onChange,
  onSubmit,
  loading,
  error,
  textoBoton,
  extraAcciones,
}: Props) {
  const [busqueda, setBusqueda] = useState("");
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const seleccionado = ingredients.find((item) => item.id === datos.ingredientId);
    if (seleccionado) setBusqueda(seleccionado.nombre);
  }, [datos.ingredientId, ingredients]);
  const resultado = useMemo(() => calcularPrueba(datos), [datos]);
  const mostrarResultado = resultado.comprado > 0 && resultado.enPlato > 0;
  const filtrados = ingredients.filter((ing) =>
    ing.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())
  );

  const actualizar = (cambios: Partial<DatosPrueba>) => onChange({ ...datos, ...cambios });

  return (
    <form onSubmit={onSubmit} className="bg-white border border-[#E8E4DF] rounded-2xl p-5 sm:p-6 space-y-5">
      <div>
        <label className="block text-sm text-[#6B6560] mb-1">¿Qué producto vas a medir?</label>
        <input
          required
          value={busqueda}
          onFocus={() => setAbierto(true)}
          onChange={(e) => {
            setBusqueda(e.target.value);
            actualizar({ ingredientId: "" });
            setAbierto(true);
          }}
          placeholder="Busca un producto de Mis ingredientes"
          className={campo}
        />
        {abierto && (
          <div className="border border-[#E8E4DF] rounded-xl mt-1 max-h-44 overflow-auto bg-white">
            {ingredients.length === 0 ? (
              <p className="px-3 py-2 text-sm text-[#6B6560]">Primero agrega productos en Mis ingredientes.</p>
            ) : filtrados.length === 0 ? (
              <p className="px-3 py-2 text-sm text-[#6B6560]">No hay coincidencias</p>
            ) : (
              filtrados.map((ing) => (
                <button
                  type="button"
                  key={ing.id}
                  onClick={() => {
                    actualizar({ ingredientId: ing.id });
                    setBusqueda(ing.nombre);
                    setAbierto(false);
                  }}
                  className="block w-full text-left px-3 py-2 hover:bg-[#F6F4F1] text-sm capitalize"
                >
                  {ing.nombre}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div>
        <label className={etiqueta}>Ponle un nombre a esta prueba (ej: Lomo crudo, Pechuga cocida)</label>
        <input
          required
          value={datos.nombrePrueba}
          onChange={(e) => actualizar({ nombrePrueba: e.target.value })}
          placeholder="Lomo crudo"
          className={campo}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={etiqueta}>¿Cuántos gramos compraste?</label>
          <input
            required
            type="number"
            min="0"
            step="any"
            value={datos.pesoCompra}
            onChange={(e) => actualizar({ pesoCompra: e.target.value })}
            placeholder="1000"
            className={campo}
          />
        </div>
        <div>
          <label className={etiqueta}>¿Cuántos gramos quedan después de limpiar?</label>
          <input
            required
            type="number"
            min="0"
            step="any"
            value={datos.pesoLimpio}
            onChange={(e) => actualizar({ pesoLimpio: e.target.value })}
            placeholder="700"
            className={campo}
          />
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-[#E8E4DF] px-4 py-3">
        <input
          type="checkbox"
          checked={datos.cocina}
          onChange={(e) => actualizar({ cocina: e.target.checked, pesoCocido: e.target.checked ? datos.pesoCocido : "" })}
          className="mt-1"
        />
        <span className="text-sm">¿Lo cocinas antes de usarlo?</span>
      </label>
      {datos.cocina && (
        <div>
          <label className={etiqueta}>¿Cuántos gramos quedan después de cocinar?</label>
          <input
            required
            type="number"
            min="0"
            step="any"
            value={datos.pesoCocido}
            onChange={(e) => actualizar({ pesoCocido: e.target.value })}
            placeholder="600"
            className={campo}
          />
        </div>
      )}

      <label className="flex items-start gap-3 rounded-xl border border-[#E8E4DF] px-4 py-3">
        <input
          type="checkbox"
          checked={datos.mermaUtil}
          onChange={(e) => actualizar({
            mermaUtil: e.target.checked,
            mermas: e.target.checked && datos.mermas.length === 0 ? [nuevaMerma()] : datos.mermas,
          })}
          className="mt-1"
        />
        <span className="text-sm">¿Queda algo que puedas reutilizar? (hueso, piel, grasa...)</span>
      </label>
      {datos.mermaUtil && (
        <div className="space-y-3">
          {datos.mermas.map((merma, index) => (
            <div key={merma.id} className="grid sm:grid-cols-[1fr_140px_auto] gap-2">
              <input
                value={merma.nombre}
                onChange={(e) => actualizar({
                  mermas: datos.mermas.map((item) => item.id === merma.id ? { ...item, nombre: e.target.value } : item),
                })}
                placeholder={index === 0 ? "Hueso" : "Piel, grasa..."}
                className={campo}
              />
              <input
                type="number"
                min="0"
                step="any"
                value={merma.gramos}
                onChange={(e) => actualizar({
                  mermas: datos.mermas.map((item) => item.id === merma.id ? { ...item, gramos: e.target.value } : item),
                })}
                placeholder="Gramos"
                className={campo}
              />
              {datos.mermas.length > 1 && (
                <button
                  type="button"
                  onClick={() => actualizar({ mermas: datos.mermas.filter((item) => item.id !== merma.id) })}
                  className="px-3 py-2 text-sm text-[#6B6560] hover:text-[#1C1B19]"
                >
                  Quitar
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => actualizar({ mermas: [...datos.mermas, nuevaMerma()] })}
            className="text-sm text-[#C45C26] hover:text-[#A34B1E]"
          >
            + Agregar otra merma útil
          </button>
        </div>
      )}

      <label className="flex items-start gap-3 rounded-xl border border-[#E8E4DF] px-4 py-3">
        <input
          type="checkbox"
          checked={datos.sePorciona}
          onChange={(e) => actualizar({ sePorciona: e.target.checked, pesoPorcion: e.target.checked ? datos.pesoPorcion : "" })}
          className="mt-1"
        />
        <span className="text-sm">¿Lo porcionas después?</span>
      </label>
      {datos.sePorciona && (
        <div>
          <label className={etiqueta}>¿Cuántos gramos quedan después de porcionar?</label>
          <input
            required
            type="number"
            min="0"
            step="any"
            value={datos.pesoPorcion}
            onChange={(e) => actualizar({ pesoPorcion: e.target.value })}
            placeholder="540"
            className={campo}
          />
        </div>
      )}

      <div className="bg-[#F6F4F1] border border-[#E8E4DF] rounded-2xl p-4 sm:p-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-[#6B6560]">Rendimiento real</p>
            <p className="text-3xl font-semibold text-[#1C1B19] mt-1">
              {mostrarResultado ? formatearPorcentaje(resultado.rendimiento) : "—"}
            </p>
            {mostrarResultado && (
              <p className="text-sm text-[#6B6560] mt-1">Llegan al plato {formatearGramos(resultado.enPlato)}</p>
            )}
          </div>
          <div>
            <p className="text-sm text-[#6B6560]">Lo que se pierde</p>
            <p className="text-3xl font-semibold text-[#C45C26] mt-1">
              {mostrarResultado ? formatearPorcentaje(resultado.mermaNoUtil) : "—"}
            </p>
            {mostrarResultado && (
              <p className="text-sm text-[#6B6560] mt-1">
                {formatearGramos(resultado.perdido)}
                {resultado.mermaUtilGramos > 0 ? ` · merma útil ${formatearGramos(resultado.mermaUtilGramos)}` : ""}
              </p>
            )}
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button disabled={loading} className="px-6 py-3.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl disabled:opacity-60">
          {loading ? "Guardando..." : textoBoton}
        </button>
        {extraAcciones}
      </div>
    </form>
  );
}
