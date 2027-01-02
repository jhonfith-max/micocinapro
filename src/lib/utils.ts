export function formatCOP(value: number): string {
  if (value == null || isNaN(value)) return "$ 0";
  const entero = Math.round(value);
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(entero);
}

export function calculateUnitPrice(precioCompra: number, cantidadCompra: number): number {
  return precioCompra / cantidadCompra;
}

function familiaUnidad(unidad: string): "masa" | "volumen" | "unidad" {
  const u = (unidad || "").toLowerCase();
  if (u === "kg" || u === "g" || u === "libra") return "masa";
  if (u === "litro" || u === "l" || u === "lt" || u === "ml") return "volumen";
  return "unidad";
}

export function cantidadEnUnidadBase(cantidad: number, unidad: string): number {
  const n = Number(cantidad) || 0;
  const u = (unidad || "").toLowerCase();
  if (u === "kg" || u === "litro" || u === "l" || u === "lt") return n * 1000;
  if (u === "libra") return n * 453.6;
  if (u === "docena") return n * 12;
  return n;
}

export function costoIngredienteEnReceta(
  ing: { precio_compra: number; cantidad_compra: number; unidad_compra: string },
  cantidadUsada: number,
  unidadUsada: string,
): number {
  const cantidadCompra = Number(ing.cantidad_compra) > 0 ? Number(ing.cantidad_compra) : 1;
  const cantidadBase = cantidadEnUnidadBase(cantidadCompra, ing.unidad_compra);
  if (!cantidadBase) return 0;
  const costoBase = Number(ing.precio_compra) / cantidadBase;
  if (familiaUnidad(unidadUsada) === familiaUnidad(ing.unidad_compra)) {
    return cantidadEnUnidadBase(cantidadUsada, unidadUsada) * costoBase;
  }
  return (Number(cantidadUsada) || 0) * (Number(ing.precio_compra) / cantidadCompra);
}

export function precioPorUnidadMenor(
  precioCompra: number,
  cantidadCompra: number,
  unidadCompra: string,
): { precio: number; unidad: string } {
  const cantidad = Number(cantidadCompra) > 0 ? Number(cantidadCompra) : 1;
  const cantidadBase = cantidadEnUnidadBase(cantidad, unidadCompra);
  const familia = familiaUnidad(unidadCompra);
  if (familia === "masa") return { precio: Number(precioCompra) / cantidadBase, unidad: "g" };
  if (familia === "volumen") return { precio: Number(precioCompra) / cantidadBase, unidad: "ml" };
  return { precio: Number(precioCompra) / cantidadBase, unidad: "unidad" };
}

export function calculateFoodCost(costo: number, precioVenta: number): number {
  if (!precioVenta) return 0;
  return Math.round((costo / precioVenta) * 100);
}

export function calculateSuggestedPrice(costo: number, foodCostObjetivo: number): number {
  return Math.round(costo / (foodCostObjetivo / 100));
}