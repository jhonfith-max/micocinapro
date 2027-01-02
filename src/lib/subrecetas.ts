import { costoIngredienteEnReceta } from "@/lib/utils";

export type IngredienteSubreceta = {
  id: string;
  nombre: string;
  precio_compra: number;
  cantidad_compra: number;
  unidad_compra: string;
  rendimiento?: number;
};

export type ItemSubreceta = {
  ingredient_id: string;
  nombre: string;
  cantidad: number;
  unidad: string;
  costo: number;
  tipo_uso: "crudo" | "limpio";
};

export const UNIDADES_SUBRECETA = ["g", "kg", "ml", "litro", "unidad"] as const;

export const costoConRendimiento = (
  ing: IngredienteSubreceta,
  cantidad: number,
  unidad: string,
  tipoUso: "crudo" | "limpio",
) => {
  let costo = costoIngredienteEnReceta(ing, cantidad, unidad);
  if (tipoUso === "limpio" && ing.rendimiento && ing.rendimiento > 0) {
    costo = costo / (ing.rendimiento / 100);
  }
  return costo;
};

export const nombreIngredienteJoin = (value: { nombre?: string } | { nombre?: string }[] | null | undefined) => {
  if (!value) return "";
  if (Array.isArray(value)) return value[0]?.nombre || "";
  return value.nombre || "";
};

export const mapaRendimientos = (
  yields: { ingredient_id: string | null; porcentaje_rendimiento: number | null }[] | null,
) => {
  const mapa: Record<string, number> = {};
  (yields || []).forEach((item) => {
    if (item.ingredient_id && item.porcentaje_rendimiento && mapa[item.ingredient_id] == null) {
      mapa[item.ingredient_id] = Number(item.porcentaje_rendimiento);
    }
  });
  return mapa;
};
