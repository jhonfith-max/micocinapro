import { supabase } from "@/lib/supabase";

export type IngredientePrueba = { id: string; nombre: string };

export type MermaUtil = { id: string; nombre: string; gramos: string };

export type DatosPrueba = {
  ingredientId: string;
  nombrePrueba: string;
  pesoCompra: string;
  pesoLimpio: string;
  cocina: boolean;
  pesoCocido: string;
  mermaUtil: boolean;
  mermas: MermaUtil[];
  sePorciona: boolean;
  pesoPorcion: string;
};

export type ResultadoPrueba = {
  comprado: number;
  enPlato: number;
  mermaUtilGramos: number;
  perdido: number;
  rendimiento: number;
  mermaNoUtil: number;
};

type ExtraLocal = {
  pesoLimpio?: string;
  cocina?: boolean;
  pesoCocido?: string;
  mermaUtil?: boolean;
  mermas?: MermaUtil[];
  sePorciona?: boolean;
  pesoPorcion?: string;
};

const extraKey = (id: string) => `micocinapro-prueba-${id}`;

export const datosPruebaVacios = (): DatosPrueba => ({
  ingredientId: "",
  nombrePrueba: "",
  pesoCompra: "",
  pesoLimpio: "",
  cocina: false,
  pesoCocido: "",
  mermaUtil: false,
  mermas: [{ id: "merma-1", nombre: "", gramos: "" }],
  sePorciona: false,
  pesoPorcion: "",
});

export const numero = (valor: string | number | null | undefined) => {
  const n = typeof valor === "number" ? valor : parseFloat(String(valor || ""));
  return Number.isFinite(n) ? n : 0;
};

export const pesoEnPlato = (datos: DatosPrueba) => {
  if (datos.sePorciona && numero(datos.pesoPorcion) > 0) return numero(datos.pesoPorcion);
  if (datos.cocina && numero(datos.pesoCocido) > 0) return numero(datos.pesoCocido);
  return numero(datos.pesoLimpio);
};

export const calcularPrueba = (datos: DatosPrueba): ResultadoPrueba => {
  const comprado = numero(datos.pesoCompra);
  const enPlato = pesoEnPlato(datos);
  const mermaUtilGramos = datos.mermaUtil
    ? datos.mermas.reduce((total, merma) => total + numero(merma.gramos), 0)
    : 0;
  const perdido = Math.max(0, comprado - enPlato - mermaUtilGramos);
  return {
    comprado,
    enPlato,
    mermaUtilGramos,
    perdido,
    rendimiento: comprado > 0 ? (enPlato / comprado) * 100 : 0,
    mermaNoUtil: comprado > 0 ? (perdido / comprado) * 100 : 0,
  };
};

export const formatearPorcentaje = (valor: number) =>
  `${valor.toLocaleString("es-CO", { maximumFractionDigits: 1, minimumFractionDigits: 0 })}%`;

export const formatearGramos = (valor: number) =>
  `${valor.toLocaleString("es-CO", { maximumFractionDigits: 1 })} g`;

export const nuevaMerma = (): MermaUtil => ({
  id: `merma-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  nombre: "",
  gramos: "",
});

export const mermasValidas = (mermas: MermaUtil[]) =>
  mermas
    .map((merma) => ({ nombre: merma.nombre.trim(), gramos: numero(merma.gramos) }))
    .filter((merma) => merma.nombre && merma.gramos > 0);

export const validarPrueba = (datos: DatosPrueba) => {
  if (!datos.ingredientId) return "Elige un producto de Mis ingredientes.";
  if (!datos.nombrePrueba.trim()) return "Ponle un nombre a esta prueba.";
  const comprado = numero(datos.pesoCompra);
  const limpio = numero(datos.pesoLimpio);
  if (comprado <= 0) return "Escribe cuántos gramos compraste.";
  if (limpio <= 0) return "Escribe cuántos gramos quedan después de limpiar.";
  if (limpio > comprado) return "Después de limpiar no puede quedar más de lo que compraste.";
  if (datos.cocina) {
    const cocido = numero(datos.pesoCocido);
    if (cocido <= 0) return "Escribe cuántos gramos quedan después de cocinar.";
    if (cocido > limpio) return "Después de cocinar no puede quedar más que después de limpiar.";
  }
  if (datos.sePorciona) {
    const porcion = numero(datos.pesoPorcion);
    const base = datos.cocina ? numero(datos.pesoCocido) : limpio;
    if (porcion <= 0) return "Escribe cuántos gramos quedan después de porcionar.";
    if (porcion > base) return "Después de porcionar no puede quedar más que en el paso anterior.";
  }
  if (datos.mermaUtil && mermasValidas(datos.mermas).length === 0) {
    return "Agrega al menos una merma útil con su nombre y su peso.";
  }
  const resultado = calcularPrueba(datos);
  if (resultado.enPlato + resultado.mermaUtilGramos > resultado.comprado + 0.001) {
    return "La suma de lo que queda y la merma útil no puede superar lo que compraste.";
  }
  return null;
};

const esColumnaNueva = (message?: string) =>
  !!message && /column|schema cache|could not find|does not exist/i.test(message);

const leerExtraLocal = (id: string): ExtraLocal | null => {
  try {
    const raw = localStorage.getItem(extraKey(id));
    return raw ? (JSON.parse(raw) as ExtraLocal) : null;
  } catch {
    return null;
  }
};

const guardarExtraLocal = (id: string, datos: DatosPrueba) => {
  localStorage.setItem(
    extraKey(id),
    JSON.stringify({
      pesoLimpio: datos.pesoLimpio,
      cocina: datos.cocina,
      pesoCocido: datos.pesoCocido,
      mermaUtil: datos.mermaUtil,
      mermas: datos.mermas,
      sePorciona: datos.sePorciona,
      pesoPorcion: datos.pesoPorcion,
    } satisfies ExtraLocal)
  );
};

const parsearUsoMerma = (uso: string | null | undefined): MermaUtil[] => {
  if (!uso) return [];
  try {
    const parsed = JSON.parse(uso);
    if (Array.isArray(parsed)) {
      return parsed.map((item, index) => ({
        id: `merma-${index + 1}`,
        nombre: String(item.nombre || ""),
        gramos: String(item.gramos || ""),
      }));
    }
  } catch {
    // El valor anterior era un texto simple.
  }
  return [{ id: "merma-1", nombre: uso, gramos: "" }];
};

export const datosDesdeRegistro = (registro: Record<string, unknown>, extras?: ExtraLocal | null): DatosPrueba => {
  const cocina = extras?.cocina ?? (registro.tipo === "coccion" || registro.tipo === "cocido" || !!registro.peso_cocido);
  const pesoLimpio = extras?.pesoLimpio
    || (registro.peso_limpio != null ? String(registro.peso_limpio) : "")
    || (!cocina && registro.peso_final != null ? String(registro.peso_final) : "");
  const pesoCocido = extras?.pesoCocido
    || (registro.peso_cocido != null ? String(registro.peso_cocido) : "")
    || (cocina && registro.peso_final != null && !registro.peso_porcion ? String(registro.peso_final) : "");
  const pesoPorcion = extras?.pesoPorcion || (registro.peso_porcion != null ? String(registro.peso_porcion) : "");
  const mermasLocales = extras?.mermas?.length ? extras.mermas : parsearUsoMerma(registro.uso_merma as string | null);
  if (mermasLocales.length === 1 && !mermasLocales[0].gramos && registro.merma_aprovechable) {
    mermasLocales[0].gramos = String(registro.merma_aprovechable);
  }
  const mermaUtil = extras?.mermaUtil ?? (mermasLocales.some((merma) => merma.nombre || merma.gramos) || numero(registro.merma_aprovechable as number) > 0);

  return {
    ingredientId: String(registro.ingredient_id || ""),
    nombrePrueba: String(registro.notas || ""),
    pesoCompra: registro.peso_inicial != null ? String(registro.peso_inicial) : "",
    pesoLimpio,
    cocina,
    pesoCocido,
    mermaUtil,
    mermas: mermasLocales.length ? mermasLocales : [{ id: "merma-1", nombre: "", gramos: "" }],
    sePorciona: extras?.sePorciona ?? !!pesoPorcion,
    pesoPorcion,
  };
};

const payloadBase = (userId: string, datos: DatosPrueba) => {
  const resultado = calcularPrueba(datos);
  const mermas = datos.mermaUtil ? mermasValidas(datos.mermas) : [];
  return {
    user_id: userId,
    ingredient_id: datos.ingredientId,
    tipo: datos.cocina ? "coccion" : "limpieza",
    peso_inicial: resultado.comprado,
    peso_final: resultado.enPlato,
    peso_desperdicio: resultado.perdido,
    porcentaje_rendimiento: Number(resultado.rendimiento.toFixed(2)),
    porcentaje_merma: Number(resultado.mermaNoUtil.toFixed(2)),
    merma_aprovechable: resultado.mermaUtilGramos,
    uso_merma: mermas.length ? JSON.stringify(mermas) : null,
    notas: datos.nombrePrueba.trim(),
  };
};

const payloadCompleto = (userId: string, datos: DatosPrueba) => ({
  ...payloadBase(userId, datos),
  peso_limpio: numero(datos.pesoLimpio),
  peso_cocido: datos.cocina ? numero(datos.pesoCocido) : null,
  peso_porcion: datos.sePorciona ? numero(datos.pesoPorcion) : null,
});

const guardarMermas = async (userId: string, pruebaId: string, datos: DatosPrueba) => {
  const { error: deleteError } = await supabase.from("merma_parts").delete().eq("yield_test_id", pruebaId);
  if (deleteError && esColumnaNueva(deleteError.message)) return;
  const filas = (datos.mermaUtil ? mermasValidas(datos.mermas) : []).map((merma) => ({
    yield_test_id: pruebaId,
    user_id: userId,
    nombre: merma.nombre,
    gramos: merma.gramos,
    se_usa: true,
    momento: "limpieza",
  }));
  if (filas.length === 0) return;
  await supabase.from("merma_parts").insert(filas);
};

export const crearPrueba = async (userId: string, datos: DatosPrueba) => {
  let { data, error } = await supabase.from("yield_tests").insert(payloadCompleto(userId, datos)).select("id").single();
  if (error && esColumnaNueva(error.message)) {
    const fallback = await supabase.from("yield_tests").insert(payloadBase(userId, datos)).select("id").single();
    data = fallback.data;
    error = fallback.error;
  }
  if (error || !data?.id) return { id: null, error: error?.message || "No se pudo crear la prueba." };
  guardarExtraLocal(data.id, datos);
  await guardarMermas(userId, data.id, datos);
  return { id: data.id as string, error: null };
};

export const actualizarPrueba = async (userId: string, pruebaId: string, datos: DatosPrueba) => {
  let { error } = await supabase.from("yield_tests").update(payloadCompleto(userId, datos)).eq("id", pruebaId).eq("user_id", userId);
  if (error && esColumnaNueva(error.message)) {
    const fallback = await supabase.from("yield_tests").update(payloadBase(userId, datos)).eq("id", pruebaId).eq("user_id", userId);
    error = fallback.error;
  }
  if (error) return error.message;
  guardarExtraLocal(pruebaId, datos);
  await guardarMermas(userId, pruebaId, datos);
  return null;
};

export const cargarPrueba = async (pruebaId: string) => {
  const { data, error } = await supabase.from("yield_tests").select("*").eq("id", pruebaId).single();
  if (error || !data) return { datos: null, error: error?.message || "No se encontró la prueba." };

  const extras = typeof window !== "undefined" ? leerExtraLocal(pruebaId) : null;
  const datos = datosDesdeRegistro(data, extras);
  const { data: parts } = await supabase.from("merma_parts").select("nombre, gramos").eq("yield_test_id", pruebaId);
  if (parts && parts.length > 0) {
    datos.mermaUtil = true;
    datos.mermas = parts.map((parte, index) => ({
      id: `merma-${index + 1}`,
      nombre: parte.nombre,
      gramos: String(parte.gramos),
    }));
  }
  return { datos, error: null };
};
