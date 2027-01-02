"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatCOP } from "@/lib/utils";
import { CATALOGO, CatalogoItem } from "@/lib/catalogo";

type Ingredient = {
  id: string;
  nombre: string;
  unidad_compra: string;
  precio_compra: number;
  cantidad_compra: number;
  precio_por_unidad: number;
  categoria?: string | null;
  proveedor?: string | null;
  alergenos?: string | null;
  precio_anterior?: number | null;
};

type Pestana = "catalogo" | "mis" | "categorias" | "proveedores";

type Supplier = {
  id: string;
  nombre: string;
  telefono?: string | null;
  correo?: string | null;
  notas?: string | null;
};

type ExtraLocal = {
  proveedor?: string;
  alergenos?: string;
  precio_anterior?: number | null;
};

const EMOJIS: Record<string, string> = {
  Carnes: "🥩",
  Charcutería: "🥓",
  Lácteos: "🧀",
  Vegetales: "🥬",
  Granos: "🌾",
  Frutas: "🍓",
  Otros: "📦",
};

const CATEGORIAS_USUARIO = [
  "Carnes",
  "Charcutería",
  "Lácteos",
  "Vegetales",
  "Granos",
  "Frutas",
  "Otros",
];

const CATEGORIA_LOCAL_KEY = "micocinapro-categorias-ingredientes";
const CATEGORIAS_PROPIAS_KEY = "micocinapro-categorias-propias";
const PROVEEDORES_LOCAL_KEY = "micocinapro-proveedores";
const EXTRA_LOCAL_KEY = "micocinapro-ingredientes-extra";
const CREAR_CATEGORIA = "__crear_categoria__";
const CREAR_PROVEEDOR = "__crear_proveedor__";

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

const UNIDADES = [
  "kg",
  "g",
  "litro",
  "ml",
  "libra",
  "unidad",
  "docena",
];

const BOTON_PRINCIPAL =
  "bg-[#C45C26] text-white hover:bg-[#A34B1E] transition-colors";

const CAMPOS_NUEVOS = ["categoria", "proveedor", "alergenos", "precio_anterior"] as const;

export default function IngredientesPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState("");
  const [advertencia, setAdvertencia] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [editando, setEditando] = useState<string | null>(null);
  const [mostrarFormularioNuevo, setMostrarFormularioNuevo] = useState(false);
  const [editandoGuardado, setEditandoGuardado] = useState<string | null>(null);
  const [pestana, setPestana] = useState<Pestana>("catalogo");
  const [contenidoVisible, setContenidoVisible] = useState(true);
  const [indicador, setIndicador] = useState({ left: 0, width: 0 });
  const [confirmarDuplicadoNuevo, setConfirmarDuplicadoNuevo] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);
  const [categoriasPropias, setCategoriasPropias] = useState<string[]>([]);
  const [editandoCategoria, setEditandoCategoria] = useState<string | null>(null);
  const [nombreCategoriaEdit, setNombreCategoriaEdit] = useState("");
  const [eliminandoCategoria, setEliminandoCategoria] = useState<string | null>(null);
  const [nuevaCategoriaTab, setNuevaCategoriaTab] = useState("");
  const [proveedores, setProveedores] = useState<Supplier[]>([]);
  const [nombreProveedor, setNombreProveedor] = useState("");
  const [telefonoProveedor, setTelefonoProveedor] = useState("");
  const [correoProveedor, setCorreoProveedor] = useState("");
  const [notasProveedor, setNotasProveedor] = useState("");
  const [editandoProveedor, setEditandoProveedor] = useState<string | null>(null);
  const [eliminandoProveedor, setEliminandoProveedor] = useState<string | null>(null);

  const catalogoTabRef = useRef<HTMLButtonElement>(null);
  const misTabRef = useRef<HTMLButtonElement>(null);
  const categoriasTabRef = useRef<HTMLButtonElement>(null);
  const proveedoresTabRef = useRef<HTMLButtonElement>(null);
  const buscadorRef = useRef<HTMLInputElement>(null);
  const primeraPestana = useRef(true);
  const tablaCategoriasRef = useRef("categorias");
  const tablaProveedoresRef = useRef("proveedores");

  const [precioEdit, setPrecioEdit] = useState("");
  const [cantidadEdit, setCantidadEdit] = useState("1");
  const [unidadEdit, setUnidadEdit] = useState("kg");

  const [nombreNuevo, setNombreNuevo] = useState("");
  const [unidadNuevo, setUnidadNuevo] = useState("kg");
  const [precioNuevo, setPrecioNuevo] = useState("");
  const [cantidadNuevo, setCantidadNuevo] = useState("1");
  const [categoriaNuevo, setCategoriaNuevo] = useState("Otros");
  const [nombreCategoriaNueva, setNombreCategoriaNueva] = useState("");
  const [proveedorNuevo, setProveedorNuevo] = useState("");
  const [proveedorNuevoSelect, setProveedorNuevoSelect] = useState("");
  const [alergenosNuevo, setAlergenosNuevo] = useState<string[]>([]);

  const [precioGuardado, setPrecioGuardado] = useState("");
  const [cantidadGuardado, setCantidadGuardado] = useState("1");
  const [unidadGuardado, setUnidadGuardado] = useState("kg");
  const [categoriaGuardado, setCategoriaGuardado] = useState("Otros");
  const [proveedorGuardado, setProveedorGuardado] = useState("");
  const [proveedorGuardadoSelect, setProveedorGuardadoSelect] = useState("");
  const [alergenosGuardado, setAlergenosGuardado] = useState<string[]>([]);

  useEffect(() => {
    fetchIngredients();
  }, []);

  useEffect(() => {
    if (!exito) return;
    const timer = window.setTimeout(() => setExito(""), 3000);
    return () => window.clearTimeout(timer);
  }, [exito]);

  useEffect(() => {
    if (!advertencia) return;
    const timer = window.setTimeout(() => setAdvertencia(""), 4000);
    return () => window.clearTimeout(timer);
  }, [advertencia]);

  useEffect(() => {
    if (primeraPestana.current) {
      primeraPestana.current = false;
      return;
    }
    setContenidoVisible(false);
    const timer = window.setTimeout(() => setContenidoVisible(true), 20);
    return () => window.clearTimeout(timer);
  }, [pestana]);

  useLayoutEffect(() => {
    const actualizarIndicador = () => {
      const activa =
        pestana === "catalogo"
          ? catalogoTabRef.current
          : pestana === "mis"
            ? misTabRef.current
            : pestana === "categorias"
              ? categoriasTabRef.current
              : proveedoresTabRef.current;
      if (!activa) return;
      setIndicador({
        left: activa.offsetLeft,
        width: activa.offsetWidth,
      });
    };

    actualizarIndicador();
    window.addEventListener("resize", actualizarIndicador);
    return () => window.removeEventListener("resize", actualizarIndicador);
  }, [pestana, ingredients.length]);

  const fetchIngredients = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("No hay sesión activa");
        setLoading(false);
        return;
      }
      const { data, error: fetchError } = await supabase
        .from("ingredients")
        .select("*")
        .eq("user_id", user.id)
        .order("nombre");
      if (fetchError) setError(fetchError.message);
      else {
        const extras = leerExtrasLocales();
        const cargados = (data || []).map((item) => ({
          ...item,
          categoria: resolverCategoria(item),
          proveedor: item.proveedor || extras[item.id]?.proveedor || "",
          alergenos: item.alergenos || extras[item.id]?.alergenos || "",
          precio_anterior: item.precio_anterior ?? extras[item.id]?.precio_anterior ?? null,
        }));
        setIngredients(cargados);
        await resolverTablasSupabase();
        await cargarCategoriasPropias(user.id, cargados);
      }
      if (fetchError) {
        await resolverTablasSupabase();
        await cargarCategoriasPropias(user.id);
      }
      await cargarProveedores(user.id);
    } catch (err) {
      setError("Error al cargar los ingredientes");
    } finally {
      setLoading(false);
    }
  };

  const categorias = Array.from(new Set(CATALOGO.map((i) => i.categoria)));

  const normalizarNombre = (nombre: string) => nombre.trim().toLowerCase();

  const leerCategoriasLocales = (): Record<string, string> => {
    try {
      return JSON.parse(window.localStorage.getItem(CATEGORIA_LOCAL_KEY) || "{}");
    } catch {
      return {};
    }
  };

  const guardarCategoriaLocal = (id: string, categoria: string) => {
    const actuales = leerCategoriasLocales();
    actuales[id] = categoria;
    window.localStorage.setItem(CATEGORIA_LOCAL_KEY, JSON.stringify(actuales));
  };

  const leerCategoriasPropiasLocales = (): string[] => {
    try {
      const valor = JSON.parse(window.localStorage.getItem(CATEGORIAS_PROPIAS_KEY) || "[]");
      return Array.isArray(valor) ? valor.filter((item) => typeof item === "string") : [];
    } catch {
      return [];
    }
  };

  const guardarCategoriasPropiasLocales = (lista: string[]) => {
    window.localStorage.setItem(CATEGORIAS_PROPIAS_KEY, JSON.stringify(lista));
  };

  const leerProveedoresLocales = (): Supplier[] => {
    try {
      const valor = JSON.parse(window.localStorage.getItem(PROVEEDORES_LOCAL_KEY) || "[]");
      return Array.isArray(valor) ? valor : [];
    } catch {
      return [];
    }
  };

  const guardarProveedoresLocales = (lista: Supplier[]) => {
    window.localStorage.setItem(PROVEEDORES_LOCAL_KEY, JSON.stringify(lista));
  };

  const leerExtrasLocales = (): Record<string, ExtraLocal> => {
    try {
      return JSON.parse(window.localStorage.getItem(EXTRA_LOCAL_KEY) || "{}");
    } catch {
      return {};
    }
  };

  const guardarExtrasLocales = (id: string, extra: ExtraLocal) => {
    const actuales = leerExtrasLocales();
    actuales[id] = { ...actuales[id], ...extra };
    window.localStorage.setItem(EXTRA_LOCAL_KEY, JSON.stringify(actuales));
  };

  const normalizarCategoria = (valor?: string | null) => {
    const limpia = valor?.trim();
    if (!limpia || limpia === CREAR_CATEGORIA) return "";
    return limpia;
  };

  const resolverCategoria = (item: Ingredient) => {
    const guardada = normalizarCategoria(item.categoria);
    if (guardada) return guardada;
    const local = typeof window !== "undefined" ? normalizarCategoria(leerCategoriasLocales()[item.id]) : "";
    if (local) return local;
    return "Otros";
  };

  const parseAlergenos = (valor?: string | null) =>
    (valor || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  const serializarAlergenos = (lista: string[]) => lista.join(", ");

  const toggleAlergeno = (lista: string[], alergeno: string) =>
    lista.includes(alergeno) ? lista.filter((item) => item !== alergeno) : [...lista, alergeno];

  const categoriasPersonalizadas = Array.from(
    new Set(
      [
        ...categoriasPropias,
        ...ingredients.map((item) => resolverCategoria(item)),
      ].filter((categoria) => categoria && !CATEGORIAS_USUARIO.includes(categoria))
    )
  ).sort((a, b) => a.localeCompare(b, "es"));

  const categoriasDisponibles = [...CATEGORIAS_USUARIO, ...categoriasPersonalizadas];

  const yaLoTiene = (nombre: string) =>
    ingredients.some((item) => normalizarNombre(item.nombre) === normalizarNombre(nombre));

  const ingredienteExistente = (nombre: string) =>
    ingredients.find((item) => normalizarNombre(item.nombre) === normalizarNombre(nombre));

  const esErrorDeColumnaNueva = (message?: string) =>
    !!message && /categoria|proveedor|alergenos|precio_anterior|ingredient_categories|suppliers|categorias|proveedores/i.test(message);

  const sinColumnasNuevas = <T extends Record<string, unknown>>(payload: T) => {
    const copia = { ...payload };
    for (const campo of CAMPOS_NUEVOS) delete copia[campo];
    return copia;
  };

  const columnaFaltante = (message?: string) =>
    CAMPOS_NUEVOS.find((campo) => !!message && new RegExp(campo, "i").test(message)) || null;

  const insertarIngrediente = async (payload: Record<string, unknown>) => {
    let actual = { ...payload };
    for (let intento = 0; intento < CAMPOS_NUEVOS.length + 1; intento++) {
      const resultado = await supabase.from("ingredients").insert(actual).select("id").single();
      if (!resultado.error) return resultado;
      const faltante = columnaFaltante(resultado.error.message);
      if (!faltante || !(faltante in actual)) return resultado;
      delete actual[faltante];
    }
    return supabase.from("ingredients").insert(sinColumnasNuevas(payload)).select("id").single();
  };

  const actualizarIngrediente = async (id: string, userId: string, payload: Record<string, unknown>) => {
    let actual = { ...payload };
    for (let intento = 0; intento < CAMPOS_NUEVOS.length + 1; intento++) {
      const resultado = await supabase.from("ingredients").update(actual).eq("id", id).eq("user_id", userId);
      if (!resultado.error) return resultado;
      const faltante = columnaFaltante(resultado.error.message);
      if (!faltante || !(faltante in actual)) return resultado;
      delete actual[faltante];
    }
    return supabase.from("ingredients").update(sinColumnasNuevas(payload)).eq("id", id).eq("user_id", userId);
  };

  const mostrarExito = (mensaje: string) => {
    setAdvertencia("");
    setExito(mensaje);
  };

  const cambiarPestana = (nueva: Pestana) => {
    if (nueva === pestana) return;
    setPestana(nueva);
  };

  const mensajeTablaFaltante = (tabla: string) =>
    `No se encontró la tabla ${tabla} en Supabase. Ejecuta supabase-categorias-proveedores.sql en el SQL Editor.`;

  const esTablaInexistente = (message?: string) =>
    !!message && /could not find the table|schema cache|does not exist/i.test(message);

  const resolverTablasSupabase = async () => {
    const categoriasActuales = await supabase.from("categorias").select("id").limit(1);
    if (!categoriasActuales.error) {
      tablaCategoriasRef.current = "categorias";
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: actuales } = await supabase.from("categorias").select("nombre").eq("user_id", user.id);
        if (!actuales || actuales.length === 0) {
          const { data: anteriores } = await supabase.from("ingredient_categories").select("nombre").eq("user_id", user.id);
          for (const categoria of anteriores || []) {
            if (categoria.nombre) {
              await supabase.from("categorias").insert({ user_id: user.id, nombre: categoria.nombre });
            }
          }
        }
      }
    } else if (esTablaInexistente(categoriasActuales.error.message)) {
      const categoriasAnteriores = await supabase.from("ingredient_categories").select("id").limit(1);
      tablaCategoriasRef.current = categoriasAnteriores.error ? "categorias" : "ingredient_categories";
    }

    const proveedoresActuales = await supabase.from("proveedores").select("id").limit(1);
    if (!proveedoresActuales.error) {
      tablaProveedoresRef.current = "proveedores";
    } else if (esTablaInexistente(proveedoresActuales.error.message)) {
      const proveedoresAnteriores = await supabase.from("suppliers").select("id").limit(1);
      tablaProveedoresRef.current = proveedoresAnteriores.error ? "proveedores" : "suppliers";
    }
  };

  const cargarCategoriasPropias = async (userId: string, ingredientesCargados: Ingredient[] = ingredients) => {
    const { data, error: fetchError } = await supabase
      .from(tablaCategoriasRef.current)
      .select("nombre")
      .eq("user_id", userId)
      .order("nombre");

    if (fetchError) {
      setError(esTablaInexistente(fetchError.message) ? mensajeTablaFaltante("categorias") : fetchError.message);
      setCategoriasPropias([]);
      return;
    }

    const nombres = (data || []).map((item) => item.nombre).filter(Boolean);
    const locales = typeof window !== "undefined" ? leerCategoriasPropiasLocales() : [];
    const derivadas = ingredientesCargados
      .map((item) => resolverCategoria(item))
      .filter((categoria) => categoria && !CATEGORIAS_USUARIO.includes(categoria));
    const faltantes = Array.from(new Set(
      [...derivadas, ...locales].filter((categoria) => categoria && !CATEGORIAS_USUARIO.includes(categoria) && !nombres.includes(categoria))
    ));
    for (const categoria of faltantes) {
      await supabase.from(tablaCategoriasRef.current).insert({ user_id: userId, nombre: categoria });
    }

    if (typeof window !== "undefined") {
      const asignaciones = leerCategoriasLocales();
      for (const item of ingredientesCargados) {
        if (item.categoria) continue;
        const local = normalizarCategoria(asignaciones[item.id]);
        if (!local) continue;
        await supabase.from("ingredients").update({ categoria: local }).eq("id", item.id).eq("user_id", userId);
      }
    }

    const { data: recargadas } = await supabase
      .from(tablaCategoriasRef.current)
      .select("nombre")
      .eq("user_id", userId)
      .order("nombre");
    const finales = Array.from(new Set(
      ((recargadas && recargadas.length > 0 ? recargadas : data) || []).map((item) => item.nombre).filter(Boolean)
        .concat(faltantes)
    )).sort((a, b) => a.localeCompare(b, "es"));
    setCategoriasPropias(finales);
    if (typeof window !== "undefined") guardarCategoriasPropiasLocales(finales);
  };

  const cargarProveedores = async (userId: string) => {
    const { data, error: fetchError } = await supabase
      .from(tablaProveedoresRef.current)
      .select("id, nombre, telefono, correo, notas")
      .eq("user_id", userId)
      .order("nombre");

    if (fetchError) {
      setError(esTablaInexistente(fetchError.message) ? mensajeTablaFaltante("proveedores") : fetchError.message);
      setProveedores([]);
      return;
    }

    setProveedores((data || []) as Supplier[]);
  };

  const persistirProveedor = async (
    userId: string,
    datos: { nombre: string; telefono?: string; correo?: string; notas?: string }
  ) => {
    const nombre = datos.nombre.trim();
    if (!nombre) return true;

    const { error: insertError } = await supabase.from(tablaProveedoresRef.current).insert({
      user_id: userId,
      nombre,
      telefono: datos.telefono?.trim() || null,
      correo: datos.correo?.trim() || null,
      notas: datos.notas?.trim() || null,
    });

    if (insertError && !/duplicate|unique/i.test(insertError.message)) {
      setError(esTablaInexistente(insertError.message) ? mensajeTablaFaltante("proveedores") : insertError.message);
      return false;
    }

    await cargarProveedores(userId);
    return true;
  };

  const persistirCategoriaPropia = async (userId: string, nombre: string) => {
    const limpia = normalizarCategoria(nombre);
    if (!limpia || CATEGORIAS_USUARIO.includes(limpia)) return true;

    const { error: insertError } = await supabase
      .from(tablaCategoriasRef.current)
      .insert({ user_id: userId, nombre: limpia });

    if (insertError && !/duplicate|unique/i.test(insertError.message)) {
      setError(esTablaInexistente(insertError.message) ? mensajeTablaFaltante("categorias") : insertError.message);
      return false;
    }

    await cargarCategoriasPropias(userId);
    return true;
  };

  const iniciarEdicion = (item: CatalogoItem) => {
    setEditando(item.id);
    setPrecioEdit(item.precio_referencia.toString());
    setCantidadEdit("1");
    setUnidadEdit(item.unidad);
    setAdvertencia("");
  };

  const guardarDesdeCatalogo = async (item: CatalogoItem) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const precioNum = parseFloat(precioEdit);
    const cantidadNum = parseFloat(cantidadEdit);
    if (isNaN(precioNum) || isNaN(cantidadNum) || cantidadNum <= 0) {
      setError("Precio o cantidad inválidos");
      return;
    }

    const precio_por_unidad = precioNum / cantidadNum;
    const { data: ingredientesActuales } = await supabase
      .from("ingredients")
      .select("id, nombre, precio_compra")
      .eq("user_id", user.id);
    const existente =
      (ingredientesActuales || []).find(
        (guardado) => normalizarNombre(guardado.nombre) === normalizarNombre(item.nombre)
      ) || ingredienteExistente(item.nombre);

    if (existente) {
      const precioAnterior = Number(existente.precio_compra);
      const cambios: Record<string, unknown> = {
        precio_compra: precioNum,
        cantidad_compra: cantidadNum,
        unidad_compra: unidadEdit,
        precio_por_unidad,
      };
      if (!Number.isNaN(precioAnterior) && precioAnterior !== precioNum) {
        cambios.precio_anterior = precioAnterior;
      }

      const { error: updateError } = await actualizarIngrediente(existente.id, user.id, cambios);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setEditando(null);
      setError(null);
      mostrarExito("Precio actualizado");
      fetchIngredients();
      return;
    }

    const payload = {
      user_id: user.id,
      nombre: item.nombre,
      unidad_compra: unidadEdit,
      precio_compra: precioNum,
      cantidad_compra: cantidadNum,
      precio_por_unidad,
      categoria: item.categoria,
    };

    const { data: insertado, error: insertError } = await insertarIngrediente(payload);

    if (insertError) {
      setError(insertError.message);
    } else {
      if (insertado?.id) guardarCategoriaLocal(insertado.id, item.categoria);
      setEditando(null);
      setError(null);
      mostrarExito("Producto agregado correctamente");
      fetchIngredients();
    }
  };

  const guardarNuevo = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const precioNum = parseFloat(precioNuevo);
    const cantidadNum = parseFloat(cantidadNuevo);
    if (!nombreNuevo || isNaN(precioNum) || isNaN(cantidadNum) || cantidadNum <= 0) {
      setError("Completa todos los campos");
      return;
    }

    if (categoriaNuevo === CREAR_CATEGORIA && !nombreCategoriaNueva.trim()) {
      setError("Escribe el nombre de la nueva categoría");
      return;
    }

    if (yaLoTiene(nombreNuevo) && !confirmarDuplicadoNuevo) {
      setConfirmarDuplicadoNuevo(true);
      setAdvertencia(`Ya tienes "${nombreNuevo.trim()}". Si lo guardas de nuevo, se agregará otra vez.`);
      return;
    }

    const precio_por_unidad = precioNum / cantidadNum;

    const categoriaNueva =
      categoriaNuevo === CREAR_CATEGORIA
        ? nombreCategoriaNueva.trim()
        : normalizarCategoria(categoriaNuevo) || "Otros";
    const alergenosTexto = serializarAlergenos(alergenosNuevo);
    const proveedorNombre = nombreProveedorResuelto(proveedorNuevoSelect, proveedorNuevo);
    const payload = {
      user_id: user.id,
      nombre: nombreNuevo.trim(),
      unidad_compra: unidadNuevo,
      precio_compra: precioNum,
      cantidad_compra: cantidadNum,
      precio_por_unidad,
      categoria: categoriaNueva,
      proveedor: proveedorNombre || null,
      alergenos: alergenosTexto || null,
    };

    const { data: insertado, error: insertError } = await insertarIngrediente(payload);

    if (insertError) {
      setError(insertError.message);
    } else {
      if (insertado?.id) {
        guardarCategoriaLocal(insertado.id, categoriaNueva);
        guardarExtrasLocales(insertado.id, {
          proveedor: proveedorNombre,
          alergenos: alergenosTexto,
        });
      }
      await persistirCategoriaPropia(user.id, categoriaNueva);
      if (proveedorNombre) await persistirProveedor(user.id, { nombre: proveedorNombre });
      setMostrarFormularioNuevo(false);
      setNombreNuevo("");
      setPrecioNuevo("");
      setCantidadNuevo("1");
      setCategoriaNuevo("Otros");
      setNombreCategoriaNueva("");
      setProveedorNuevo("");
      setProveedorNuevoSelect("");
      setAlergenosNuevo([]);
      setConfirmarDuplicadoNuevo(false);
      setError(null);
      mostrarExito("Producto agregado correctamente");
      fetchIngredients();
      window.setTimeout(() => buscadorRef.current?.focus(), 0);
    }
  };

  const iniciarEdicionGuardado = (item: Ingredient) => {
    setEditandoGuardado(item.id);
    setPrecioGuardado(String(item.precio_compra ?? ""));
    setCantidadGuardado(String(item.cantidad_compra ?? 1));
    setUnidadGuardado(item.unidad_compra || "kg");
    setCategoriaGuardado(resolverCategoria(item));
    const proveedorActual = item.proveedor || "";
    const existeProveedor = proveedores.some(
      (proveedor) => normalizarNombre(proveedor.nombre) === normalizarNombre(proveedorActual)
    );
    setProveedorGuardadoSelect(proveedorActual ? (existeProveedor ? proveedorActual : CREAR_PROVEEDOR) : "");
    setProveedorGuardado(existeProveedor ? "" : proveedorActual);
    setAlergenosGuardado(parseAlergenos(item.alergenos));
    setEliminandoId(null);
  };

  const guardarEdicionGuardado = async (item: Ingredient) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const precioNum = parseFloat(precioGuardado);
    const cantidadNum = parseFloat(cantidadGuardado);
    if (isNaN(precioNum) || isNaN(cantidadNum) || cantidadNum <= 0) {
      setError("Precio o cantidad inválidos");
      return;
    }

    const alergenosTexto = serializarAlergenos(alergenosGuardado);
    const proveedorNombre = nombreProveedorResuelto(proveedorGuardadoSelect, proveedorGuardado);
    const cambios: Record<string, unknown> = {
      precio_compra: precioNum,
      cantidad_compra: cantidadNum,
      unidad_compra: unidadGuardado,
      precio_por_unidad: precioNum / cantidadNum,
      categoria: categoriaGuardado,
      proveedor: proveedorNombre || null,
      alergenos: alergenosTexto || null,
    };

    if (Number(item.precio_compra) !== precioNum) {
      cambios.precio_anterior = Number(item.precio_compra);
    }

    const { error: updateError } = await actualizarIngrediente(item.id, user.id, cambios);

    if (updateError) {
      setError(updateError.message);
    } else {
      guardarCategoriaLocal(item.id, categoriaGuardado);
      guardarExtrasLocales(item.id, {
        proveedor: proveedorNombre,
        alergenos: alergenosTexto,
        precio_anterior: cambios.precio_anterior != null ? Number(cambios.precio_anterior) : item.precio_anterior ?? null,
      });
      await persistirCategoriaPropia(user.id, categoriaGuardado);
      if (proveedorNombre) await persistirProveedor(user.id, { nombre: proveedorNombre });
      setEditandoGuardado(null);
      setError(null);
      mostrarExito("Producto actualizado correctamente");
      fetchIngredients();
    }
  };

  const pedirEliminar = (id: string) => {
    setEliminandoId(id);
    setEditandoGuardado(null);
  };

  const eliminarIngrediente = async (id: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error: deleteError } = await supabase
      .from("ingredients")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setIngredients((prev) => prev.filter((item) => item.id !== id));
    if (editandoGuardado === id) setEditandoGuardado(null);
    setEliminandoId(null);
    setError(null);
  };

  const crearCategoriaDesdeTab = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const nombre = nuevaCategoriaTab.trim();
    if (!nombre) {
      setError("Escribe el nombre de la categoría");
      return;
    }
    if (categoriasDisponibles.some((categoria) => normalizarNombre(categoria) === normalizarNombre(nombre))) {
      setError("Esa categoría ya existe");
      return;
    }

    const guardada = await persistirCategoriaPropia(user.id, nombre);
    if (!guardada) return;
    setNuevaCategoriaTab("");
    setError(null);
    mostrarExito("Categoría creada");
  };

  const iniciarEdicionCategoria = (nombre: string) => {
    setEditandoCategoria(nombre);
    setNombreCategoriaEdit(nombre);
    setEliminandoCategoria(null);
  };

  const guardarNombreCategoria = async (anterior: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const nuevo = nombreCategoriaEdit.trim();
    if (!nuevo) {
      setError("Escribe el nombre de la categoría");
      return;
    }
    if (CATEGORIAS_USUARIO.includes(nuevo)) {
      setError("Ese nombre está reservado para una categoría fija");
      return;
    }
    if (
      categoriasDisponibles.some(
        (categoria) => categoria !== anterior && normalizarNombre(categoria) === normalizarNombre(nuevo)
      )
    ) {
      setError("Esa categoría ya existe");
      return;
    }

    const afectados = ingredients.filter((item) => resolverCategoria(item) === anterior);
    for (const item of afectados) {
      let { error: updateError } = await supabase
        .from("ingredients")
        .update({ categoria: nuevo })
        .eq("id", item.id)
        .eq("user_id", user.id);
      if (updateError && esErrorDeColumnaNueva(updateError.message)) updateError = null;
      if (updateError) {
        setError(updateError.message);
        return;
      }
      guardarCategoriaLocal(item.id, nuevo);
    }

    const { data: renombradas, error: renameError } = await supabase
      .from(tablaCategoriasRef.current)
      .update({ nombre: nuevo })
      .eq("user_id", user.id)
      .eq("nombre", anterior)
      .select("id");

    if (renameError) {
      setError(esTablaInexistente(renameError.message) ? mensajeTablaFaltante("categorias") : renameError.message);
      return;
    }

    if (!renombradas || renombradas.length === 0) {
      const { error: insertError } = await supabase
        .from(tablaCategoriasRef.current)
        .insert({ user_id: user.id, nombre: nuevo });
      if (insertError && !/duplicate|unique/i.test(insertError.message)) {
        setError(esTablaInexistente(insertError.message) ? mensajeTablaFaltante("categorias") : insertError.message);
        return;
      }
    }

    setEditandoCategoria(null);
    setNombreCategoriaEdit("");
    setError(null);
    mostrarExito("Categoría actualizada");
    fetchIngredients();
  };

  const eliminarCategoriaPropia = async (nombre: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const afectados = ingredients.filter((item) => resolverCategoria(item) === nombre);
    for (const item of afectados) {
      let { error: updateError } = await supabase
        .from("ingredients")
        .update({ categoria: "Otros" })
        .eq("id", item.id)
        .eq("user_id", user.id);
      if (updateError && esErrorDeColumnaNueva(updateError.message)) updateError = null;
      if (updateError) {
        setError(updateError.message);
        return;
      }
      guardarCategoriaLocal(item.id, "Otros");
    }

    const { error: deleteError } = await supabase
      .from(tablaCategoriasRef.current)
      .delete()
      .eq("user_id", user.id)
      .eq("nombre", nombre);

    if (deleteError) {
      setError(esTablaInexistente(deleteError.message) ? mensajeTablaFaltante("categorias") : deleteError.message);
      return;
    }

    setCategoriasPropias((prev) => prev.filter((categoria) => categoria !== nombre));
    setEliminandoCategoria(null);
    setError(null);
    mostrarExito("Categoría eliminada. Los ingredientes pasaron a Otros");
    fetchIngredients();
  };

  const limpiarFormularioProveedor = () => {
    setNombreProveedor("");
    setTelefonoProveedor("");
    setCorreoProveedor("");
    setNotasProveedor("");
    setEditandoProveedor(null);
  };

  const guardarProveedorDesdeTab = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const nombre = nombreProveedor.trim();
    if (!nombre) {
      setError("Escribe el nombre del proveedor");
      return;
    }

    if (editandoProveedor) {
      const actual = proveedores.find((item) => item.id === editandoProveedor);
      const cambios = {
        nombre,
        telefono: telefonoProveedor.trim() || null,
        correo: correoProveedor.trim() || null,
        notas: notasProveedor.trim() || null,
      };

      const { error: updateError } = await supabase
        .from(tablaProveedoresRef.current)
        .update(cambios)
        .eq("id", editandoProveedor)
        .eq("user_id", user.id);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      if (actual && actual.nombre !== nombre) {
        const afectados = ingredients.filter(
          (item) => normalizarNombre(item.proveedor || "") === normalizarNombre(actual.nombre)
        );
        for (const item of afectados) {
          let { error: ingError } = await supabase
            .from("ingredients")
            .update({ proveedor: nombre })
            .eq("id", item.id)
            .eq("user_id", user.id);
          if (ingError && esErrorDeColumnaNueva(ingError.message)) ingError = null;
          guardarExtrasLocales(item.id, { proveedor: nombre });
        }
      }

      limpiarFormularioProveedor();
      setError(null);
      mostrarExito("Proveedor actualizado");
      fetchIngredients();
      return;
    }

    if (proveedores.some((item) => normalizarNombre(item.nombre) === normalizarNombre(nombre))) {
      setError("Ese proveedor ya existe");
      return;
    }

    const guardado = await persistirProveedor(user.id, {
      nombre,
      telefono: telefonoProveedor,
      correo: correoProveedor,
      notas: notasProveedor,
    });
    if (!guardado) return;
    limpiarFormularioProveedor();
    setError(null);
    mostrarExito("Proveedor agregado");
  };

  const iniciarEdicionProveedor = (proveedor: Supplier) => {
    setEditandoProveedor(proveedor.id);
    setNombreProveedor(proveedor.nombre);
    setTelefonoProveedor(proveedor.telefono || "");
    setCorreoProveedor(proveedor.correo || "");
    setNotasProveedor(proveedor.notas || "");
    setEliminandoProveedor(null);
  };

  const eliminarProveedor = async (id: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error: deleteError } = await supabase
      .from(tablaProveedoresRef.current)
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setEliminandoProveedor(null);
    if (editandoProveedor === id) limpiarFormularioProveedor();
    setError(null);
    mostrarExito("Proveedor eliminado");
    fetchIngredients();
  };

  const precioPorUnidadMenor = (precio: number, unidad: string) => {
    const u = unidad.toLowerCase();
    if (u === "kg") return formatCOP(precio / 1000) + "/g";
    if (u === "litro") return formatCOP(precio / 1000) + "/ml";
    if (u === "libra") return formatCOP(precio / 453.6) + "/g";
    if (u === "g") return formatCOP(precio) + "/g";
    if (u === "ml") return formatCOP(precio) + "/ml";
    if (u === "docena") return formatCOP(precio / 12) + "/unidad";
    return formatCOP(precio) + "/unidad";
  };

  const precioGuardadoPorUnidadMenor = (item: Ingredient) => {
    const cantidad = Number(item.cantidad_compra) > 0 ? Number(item.cantidad_compra) : 1;
    const precioUnidad = Number(item.precio_compra) / cantidad;
    return precioPorUnidadMenor(precioUnidad, item.unidad_compra);
  };

  const ingredientesFiltrados = ingredients.filter((item) =>
    item.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const categoriasPropiasFiltradas = categoriasPersonalizadas.filter((categoria) =>
    categoria.toLowerCase().includes(busqueda.toLowerCase())
  );

  const proveedoresFiltrados = proveedores.filter((proveedor) =>
    [proveedor.nombre, proveedor.telefono, proveedor.correo, proveedor.notas]
      .filter(Boolean)
      .some((valor) => String(valor).toLowerCase().includes(busqueda.toLowerCase()))
  );

  const nombreProveedorResuelto = (select: string, escrito: string) =>
    select === CREAR_PROVEEDOR ? escrito.trim() : select.trim();

  const clasePestana = (activa: boolean) =>
    `relative z-10 shrink-0 px-1 pb-3 text-sm font-medium transition-colors duration-200 ${
      activa
        ? "text-[#C45C26] hover:text-[#A34B1E]"
        : "text-gray-500 hover:text-gray-700"
    }`;

  const camposAlergenos = (
    seleccionados: string[],
    onChange: (lista: string[]) => void
  ) => (
    <div>
      <p className="mb-2 text-xs text-gray-600">Alérgenos (opcional)</p>
      <div className="flex flex-wrap gap-2">
        {ALERGENOS_BASE.map((alergeno) => {
          const activo = seleccionados.includes(alergeno);
          return (
            <button
              key={alergeno}
              type="button"
              onClick={() => onChange(toggleAlergeno(seleccionados, alergeno))}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                activo
                  ? "border-[#C45C26] bg-[#C45C26]/10 text-[#C45C26]"
                  : "border-gray-200 bg-white text-gray-600 hover:border-[#C45C26]/40"
              }`}
            >
              {alergeno}
            </button>
          );
        })}
      </div>
    </div>
  );

  const camposEdicionGuardado = (item: Ingredient) => (
    <div className="space-y-3">
      <div>
        <label className="block text-xs text-gray-600 mb-1">¿Cuánto te cuesta?</label>
        <input
          type="number"
          value={precioGuardado}
          onChange={(e) => setPrecioGuardado(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg text-sm"
        />
        {item.precio_anterior != null && Number(item.precio_anterior) > 0 && (
          <p className="mt-1 text-xs text-gray-500">
            Precio anterior: {formatCOP(Number(item.precio_anterior))}
          </p>
        )}
      </div>
      <div>
        <label className="block text-xs text-gray-600 mb-1">¿Cuánto compras?</label>
        <input
          type="number"
          value={cantidadGuardado}
          onChange={(e) => setCantidadGuardado(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg text-sm"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-600 mb-1">Unidad</label>
        <select
          value={unidadGuardado}
          onChange={(e) => setUnidadGuardado(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg text-sm"
        >
          {UNIDADES.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs text-gray-600 mb-1">Categoría</label>
        <select
          value={categoriaGuardado}
          onChange={(e) => setCategoriaGuardado(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg text-sm"
        >
          {categoriasDisponibles.map((categoria) => (
            <option key={categoria} value={categoria}>{categoria}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs text-gray-600 mb-1">Proveedor (opcional)</label>
        <select
          value={proveedorGuardadoSelect}
          onChange={(e) => {
            setProveedorGuardadoSelect(e.target.value);
            if (e.target.value !== CREAR_PROVEEDOR) setProveedorGuardado("");
          }}
          className="w-full px-3 py-2 border rounded-lg text-sm"
        >
          <option value="">Sin proveedor</option>
          {proveedores.map((proveedor) => (
            <option key={proveedor.id} value={proveedor.nombre}>{proveedor.nombre}</option>
          ))}
          <option value={CREAR_PROVEEDOR}>+ Escribir un proveedor nuevo</option>
        </select>
        {proveedorGuardadoSelect === CREAR_PROVEEDOR && (
          <input
            value={proveedorGuardado}
            onChange={(e) => setProveedorGuardado(e.target.value)}
            placeholder="Nombre del proveedor"
            className="mt-2 w-full px-3 py-2 border rounded-lg text-sm"
          />
        )}
      </div>
      {camposAlergenos(alergenosGuardado, setAlergenosGuardado)}
      <p className="text-xs text-gray-500">
        Precio unitario: {precioGuardadoPorUnidadMenor({
          ...item,
          precio_compra: parseFloat(precioGuardado) || 0,
          cantidad_compra: parseFloat(cantidadGuardado) || 1,
          unidad_compra: unidadGuardado,
        })}
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          onClick={() => guardarEdicionGuardado(item)}
          className={`px-3 py-2 text-sm rounded-lg ${BOTON_PRINCIPAL}`}
        >
          Guardar
        </button>
        <button
          onClick={() => setEditandoGuardado(null)}
          className="px-3 py-2 border text-sm rounded-lg"
        >
          Cancelar
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl overflow-x-hidden">
      {exito && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-800 shadow-lg"
        >
          {exito}
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold">Ingredientes</h1>
        <p className="text-gray-500 text-sm mt-1">Haz clic en un producto para cambiar el precio y agregarlo</p>
      </div>

      {advertencia && (
        <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          {advertencia}
        </p>
      )}

      <div className="mb-6">
        {!mostrarFormularioNuevo ? (
          <button
            onClick={() => {
              setMostrarFormularioNuevo(true);
              setCategoriaNuevo("Otros");
              setNombreCategoriaNueva("");
              setProveedorNuevo("");
              setProveedorNuevoSelect("");
              setAlergenosNuevo([]);
              setConfirmarDuplicadoNuevo(false);
              setAdvertencia("");
            }}
            className="text-sm font-medium text-[#C45C26] hover:text-[#A34B1E]"
          >
            + Agregar un producto que no está en el catálogo
          </button>
        ) : (
          <form onSubmit={guardarNuevo} className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5">
            <h3 className="font-semibold mb-3">Agregar producto nuevo</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs mb-1 text-gray-600">Nombre del producto</label>
                <input
                  value={nombreNuevo}
                  onChange={(e) => {
                    setNombreNuevo(e.target.value);
                    setConfirmarDuplicadoNuevo(false);
                  }}
                  required
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs mb-1 text-gray-600">Unidad</label>
                <select value={unidadNuevo} onChange={(e) => setUnidadNuevo(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                  {UNIDADES.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs mb-1 text-gray-600">Categoría</label>
                <select
                  value={categoriaNuevo}
                  onChange={(e) => {
                    setCategoriaNuevo(e.target.value);
                    if (e.target.value !== CREAR_CATEGORIA) setNombreCategoriaNueva("");
                  }}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  {categoriasDisponibles.map((categoria) => (
                    <option key={categoria} value={categoria}>{categoria}</option>
                  ))}
                  <option value={CREAR_CATEGORIA}>+ Crear nueva categoría</option>
                </select>
                {categoriaNuevo === CREAR_CATEGORIA && (
                  <input
                    value={nombreCategoriaNueva}
                    onChange={(e) => setNombreCategoriaNueva(e.target.value)}
                    placeholder="Nombre de la nueva categoría"
                    className="mt-2 w-full px-3 py-2 border rounded-lg text-sm"
                  />
                )}
              </div>
              <div>
                <label className="block text-xs mb-1 text-gray-600">Proveedor (opcional)</label>
                <select
                  value={proveedorNuevoSelect}
                  onChange={(e) => {
                    setProveedorNuevoSelect(e.target.value);
                    if (e.target.value !== CREAR_PROVEEDOR) setProveedorNuevo("");
                  }}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="">Sin proveedor</option>
                  {proveedores.map((proveedor) => (
                    <option key={proveedor.id} value={proveedor.nombre}>{proveedor.nombre}</option>
                  ))}
                  <option value={CREAR_PROVEEDOR}>+ Escribir un proveedor nuevo</option>
                </select>
                {proveedorNuevoSelect === CREAR_PROVEEDOR && (
                  <input
                    value={proveedorNuevo}
                    onChange={(e) => setProveedorNuevo(e.target.value)}
                    placeholder="Nombre del proveedor"
                    className="mt-2 w-full px-3 py-2 border rounded-lg text-sm"
                  />
                )}
              </div>
              <div>
                <label className="block text-xs mb-1 text-gray-600">¿Cuánto te cuesta?</label>
                <input type="number" value={precioNuevo} onChange={(e) => setPrecioNuevo(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs mb-1 text-gray-600">¿Cuánto compras?</label>
                <input type="number" value={cantidadNuevo} onChange={(e) => setCantidadNuevo(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
            </div>
            <div className="mt-3">
              {camposAlergenos(alergenosNuevo, setAlergenosNuevo)}
            </div>
            {yaLoTiene(nombreNuevo) && (
              <p className="mt-3 text-xs font-medium text-amber-700">Ya lo tienes</p>
            )}
            <div className="flex flex-wrap gap-2 mt-4">
              <button type="submit" className={`px-4 py-2 text-sm rounded-lg ${BOTON_PRINCIPAL}`}>
                {confirmarDuplicadoNuevo ? "Agregar de todos modos" : "Guardar"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMostrarFormularioNuevo(false);
                  setCategoriaNuevo("Otros");
                  setNombreCategoriaNueva("");
                  setProveedorNuevo("");
                  setProveedorNuevoSelect("");
                  setAlergenosNuevo([]);
                  setConfirmarDuplicadoNuevo(false);
                  setAdvertencia("");
                }}
                className="px-4 py-2 border text-sm rounded-lg"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="mb-6">
        <input
          ref={buscadorRef}
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder={
            pestana === "mis"
              ? "Buscar en mis ingredientes..."
              : pestana === "categorias"
                ? "Buscar categoría..."
                : pestana === "proveedores"
                  ? "Buscar proveedor..."
                  : "Buscar producto..."
          }
          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C45C26]/30 outline-none"
        />
      </div>

      <div className="mb-6 border-b border-gray-200 overflow-x-auto">
        <div className="relative flex min-w-max gap-4 sm:gap-6" role="tablist" aria-label="Vistas de ingredientes">
          <button
            ref={catalogoTabRef}
            type="button"
            role="tab"
            aria-selected={pestana === "catalogo"}
            onClick={() => cambiarPestana("catalogo")}
            className={clasePestana(pestana === "catalogo")}
          >
            Catálogo
          </button>
          <button
            ref={misTabRef}
            type="button"
            role="tab"
            aria-selected={pestana === "mis"}
            onClick={() => cambiarPestana("mis")}
            className={clasePestana(pestana === "mis")}
          >
            Mis ingredientes · {ingredients.length}
          </button>
          <button
            ref={categoriasTabRef}
            type="button"
            role="tab"
            aria-selected={pestana === "categorias"}
            onClick={() => cambiarPestana("categorias")}
            className={clasePestana(pestana === "categorias")}
          >
            Categorías
          </button>
          <button
            ref={proveedoresTabRef}
            type="button"
            role="tab"
            aria-selected={pestana === "proveedores"}
            onClick={() => cambiarPestana("proveedores")}
            className={clasePestana(pestana === "proveedores")}
          >
            Proveedores
          </button>
          <span
            aria-hidden="true"
            className="absolute bottom-0 h-0.5 rounded-full bg-[#C45C26] transition-all duration-200 ease-out"
            style={{ left: indicador.left, width: indicador.width }}
          />
        </div>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <div
        className={`transition-opacity duration-200 ease-out ${
          contenidoVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        {pestana === "catalogo" ? (
          <div role="tabpanel">
            {categorias.map((cat) => {
              const items = CATALOGO.filter(
                (i) => i.categoria === cat && i.nombre.toLowerCase().includes(busqueda.toLowerCase())
              );
              if (items.length === 0) return null;
              return (
                <div key={cat} className="mb-8">
                  <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <span>{EMOJIS[cat] || "📦"}</span>
                    {cat}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {items.map((item) => {
                      const duplicado = yaLoTiene(item.nombre);
                      return (
                        <div key={item.id} className="p-4 border border-gray-200 rounded-xl bg-white">
                          {editando === item.id ? (
                            <div>
                              <div className="mb-3 flex items-start justify-between gap-2">
                                <p className="font-medium">{item.nombre}</p>
                                {duplicado && (
                                  <span className="shrink-0 text-[11px] font-medium text-[#C45C26]/80">
                                    Ya lo tienes
                                  </span>
                                )}
                              </div>
                              <div className="space-y-2">
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">¿Cuánto te cuesta?</label>
                                  <input
                                    type="number"
                                    value={precioEdit}
                                    onChange={(e) => setPrecioEdit(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">¿Cuánto compras?</label>
                                  <input
                                    type="number"
                                    value={cantidadEdit}
                                    onChange={(e) => setCantidadEdit(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">Unidad</label>
                                  <select
                                    value={unidadEdit}
                                    onChange={(e) => setUnidadEdit(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg text-sm"
                                  >
                                    {UNIDADES.map((u) => (
                                      <option key={u} value={u}>{u}</option>
                                    ))}
                                  </select>
                                </div>
                                <div className="flex gap-2 pt-1">
                                  <button
                                    onClick={() => guardarDesdeCatalogo(item)}
                                    className={`flex-1 py-2 text-sm rounded-lg ${BOTON_PRINCIPAL}`}
                                  >
                                    Guardar
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditando(null);
                                      setAdvertencia("");
                                    }}
                                    className="px-3 py-2 border text-sm rounded-lg"
                                  >
                                    X
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <button onClick={() => iniciarEdicion(item)} className="w-full text-left">
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-medium">{item.nombre}</p>
                                {duplicado && (
                                  <span className="shrink-0 text-[11px] font-medium text-[#C45C26]/80">
                                    Ya lo tienes
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{formatCOP(item.precio_referencia)} / {item.unidad}</p>
                              <p className="text-xs text-[#C45C26]">{precioPorUnidadMenor(item.precio_referencia, item.unidad)}</p>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : pestana === "mis" ? (
          <div role="tabpanel">
            {loading ? (
              <p className="text-sm text-gray-500">Cargando...</p>
            ) : ingredients.length === 0 ? (
              <p className="text-sm text-gray-500">Aún no tienes ingredientes. Agrega uno desde el catálogo o crea uno nuevo.</p>
            ) : ingredientesFiltrados.length === 0 ? (
              <p className="text-sm text-gray-500">No hay ingredientes con ese nombre.</p>
            ) : (
              <div className="space-y-8">
                {categoriasDisponibles.map((cat) => {
                  const items = ingredientesFiltrados.filter((item) => resolverCategoria(item) === cat);
                  if (items.length === 0) return null;
                  return (
                    <div key={cat}>
                      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <span>{EMOJIS[cat] || "📦"}</span>
                        {cat}
                      </h2>
                      <div className="space-y-3">
                        {items.map((item) => (
                          <div key={item.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                            {editandoGuardado === item.id ? (
                              <>
                                <p className="mb-3 font-medium">{item.nombre}</p>
                                {camposEdicionGuardado(item)}
                              </>
                            ) : eliminandoId === item.id ? (
                              <>
                                <p className="font-medium">{item.nombre}</p>
                                <p className="mt-2 text-sm text-gray-700">¿Estás seguro de eliminar este ingrediente?</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  <button
                                    onClick={() => eliminarIngrediente(item.id)}
                                    className="px-3 py-2 text-sm rounded-lg bg-red-600 text-white"
                                  >
                                    Sí, eliminar
                                  </button>
                                  <button
                                    onClick={() => setEliminandoId(null)}
                                    className="px-3 py-2 border text-sm rounded-lg"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              </>
                            ) : (
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                  <p className="font-medium">{item.nombre}</p>
                                  <p className="mt-1 text-sm text-gray-600">{formatCOP(item.precio_compra)}</p>
                                  <p className="text-sm text-gray-600">{item.cantidad_compra} {item.unidad_compra}</p>
                                  <p className="mt-1 text-xs text-[#C45C26]">Precio unitario: {precioGuardadoPorUnidadMenor(item)}</p>
                                  {item.proveedor && (
                                    <p className="mt-1 text-xs text-gray-500">Proveedor: {item.proveedor}</p>
                                  )}
                                  {item.alergenos && (
                                    <p className="mt-1 text-xs text-gray-500">Alérgenos: {item.alergenos}</p>
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-3">
                                  <button
                                    onClick={() => iniciarEdicionGuardado(item)}
                                    className="text-sm font-medium text-[#C45C26] hover:underline"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    onClick={() => pedirEliminar(item.id)}
                                    className="text-sm font-medium text-red-600 hover:underline"
                                  >
                                    Eliminar
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : pestana === "categorias" ? (
          <div role="tabpanel" className="space-y-5">
            <form onSubmit={crearCategoriaDesdeTab} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <h2 className="font-semibold">Nueva categoría</h2>
              <p className="mt-1 text-sm text-gray-500">Crea una categoría propia para organizar tus ingredientes.</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  value={nuevaCategoriaTab}
                  onChange={(e) => setNuevaCategoriaTab(e.target.value)}
                  placeholder="Ej. Especias"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <button type="submit" className={`px-4 py-2 text-sm rounded-lg ${BOTON_PRINCIPAL}`}>
                  Crear
                </button>
              </div>
            </form>

            {categoriasPersonalizadas.length === 0 ? (
              <p className="text-sm text-gray-500">Aún no tienes categorías propias.</p>
            ) : categoriasPropiasFiltradas.length === 0 ? (
              <p className="text-sm text-gray-500">No hay categorías con ese nombre.</p>
            ) : (
              <div className="space-y-3">
                {categoriasPropiasFiltradas.map((categoria) => {
                  const cantidad = ingredients.filter((item) => resolverCategoria(item) === categoria).length;
                  return (
                    <div key={categoria} className="rounded-2xl border border-gray-200 bg-white p-4">
                      {editandoCategoria === categoria ? (
                        <div className="space-y-3">
                          <label className="block text-xs text-gray-600">Nombre de la categoría</label>
                          <input
                            value={nombreCategoriaEdit}
                            onChange={(e) => setNombreCategoriaEdit(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg text-sm"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => guardarNombreCategoria(categoria)}
                              className={`px-3 py-2 text-sm rounded-lg ${BOTON_PRINCIPAL}`}
                            >
                              Guardar
                            </button>
                            <button
                              onClick={() => {
                                setEditandoCategoria(null);
                                setNombreCategoriaEdit("");
                              }}
                              className="px-3 py-2 border text-sm rounded-lg"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : eliminandoCategoria === categoria ? (
                        <>
                          <p className="font-medium">{categoria}</p>
                          <p className="mt-2 text-sm text-gray-700">
                            ¿Eliminar esta categoría? Sus ingredientes pasarán a Otros.
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              onClick={() => eliminarCategoriaPropia(categoria)}
                              className="px-3 py-2 text-sm rounded-lg bg-red-600 text-white"
                            >
                              Sí, eliminar
                            </button>
                            <button
                              onClick={() => setEliminandoCategoria(null)}
                              className="px-3 py-2 border text-sm rounded-lg"
                            >
                              Cancelar
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-start gap-3">
                            <span className="text-xl">{EMOJIS[categoria] || "📦"}</span>
                            <div>
                              <p className="font-medium">{categoria}</p>
                              <p className="mt-1 text-sm text-gray-500">
                                {cantidad} {cantidad === 1 ? "ingrediente" : "ingredientes"}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-3">
                            <button
                              onClick={() => iniciarEdicionCategoria(categoria)}
                              className="text-sm font-medium text-[#C45C26] hover:underline"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => {
                                setEliminandoCategoria(categoria);
                                setEditandoCategoria(null);
                              }}
                              className="text-sm font-medium text-red-600 hover:underline"
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div role="tabpanel" className="space-y-5">
            <form onSubmit={guardarProveedorDesdeTab} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <h2 className="font-semibold">{editandoProveedor ? "Editar proveedor" : "Nuevo proveedor"}</h2>
              <p className="mt-1 text-sm text-gray-500">Guarda los datos de quien te vende los ingredientes.</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-gray-600">Nombre</label>
                  <input
                    value={nombreProveedor}
                    onChange={(e) => setNombreProveedor(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-600">Teléfono</label>
                  <input
                    value={telefonoProveedor}
                    onChange={(e) => setTelefonoProveedor(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-600">Correo</label>
                  <input
                    type="email"
                    value={correoProveedor}
                    onChange={(e) => setCorreoProveedor(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-600">Notas (opcional)</label>
                  <input
                    value={notasProveedor}
                    onChange={(e) => setNotasProveedor(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="submit" className={`px-4 py-2 text-sm rounded-lg ${BOTON_PRINCIPAL}`}>
                  {editandoProveedor ? "Guardar cambios" : "Agregar proveedor"}
                </button>
                {editandoProveedor && (
                  <button
                    type="button"
                    onClick={limpiarFormularioProveedor}
                    className="px-4 py-2 border text-sm rounded-lg"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            {proveedores.length === 0 ? (
              <p className="text-sm text-gray-500">Aún no tienes proveedores.</p>
            ) : proveedoresFiltrados.length === 0 ? (
              <p className="text-sm text-gray-500">No hay proveedores con esa búsqueda.</p>
            ) : (
              <div className="space-y-3">
                {proveedoresFiltrados.map((proveedor) => (
                  <div key={proveedor.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                    {eliminandoProveedor === proveedor.id ? (
                      <>
                        <p className="font-medium">{proveedor.nombre}</p>
                        <p className="mt-2 text-sm text-gray-700">¿Estás seguro de eliminar este proveedor?</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            onClick={() => eliminarProveedor(proveedor.id)}
                            className="px-3 py-2 text-sm rounded-lg bg-red-600 text-white"
                          >
                            Sí, eliminar
                          </button>
                          <button
                            onClick={() => setEliminandoProveedor(null)}
                            className="px-3 py-2 border text-sm rounded-lg"
                          >
                            Cancelar
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-medium">{proveedor.nombre}</p>
                          {proveedor.telefono && <p className="mt-1 text-sm text-gray-600">{proveedor.telefono}</p>}
                          {proveedor.correo && <p className="text-sm text-gray-600">{proveedor.correo}</p>}
                          {proveedor.notas && <p className="mt-1 text-xs text-gray-500">{proveedor.notas}</p>}
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={() => iniciarEdicionProveedor(proveedor)}
                            className="text-sm font-medium text-[#C45C26] hover:underline"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => {
                              setEliminandoProveedor(proveedor.id);
                              setEditandoProveedor(null);
                            }}
                            className="text-sm font-medium text-red-600 hover:underline"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
