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
};

type Pestana = "catalogo" | "mis";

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
const CREAR_CATEGORIA = "__crear_categoria__";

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

  const catalogoTabRef = useRef<HTMLButtonElement>(null);
  const misTabRef = useRef<HTMLButtonElement>(null);
  const buscadorRef = useRef<HTMLInputElement>(null);
  const primeraPestana = useRef(true);

  const [precioEdit, setPrecioEdit] = useState("");
  const [cantidadEdit, setCantidadEdit] = useState("1");
  const [unidadEdit, setUnidadEdit] = useState("kg");

  const [nombreNuevo, setNombreNuevo] = useState("");
  const [unidadNuevo, setUnidadNuevo] = useState("kg");
  const [precioNuevo, setPrecioNuevo] = useState("");
  const [cantidadNuevo, setCantidadNuevo] = useState("1");
  const [categoriaNuevo, setCategoriaNuevo] = useState("Otros");
  const [nombreCategoriaNueva, setNombreCategoriaNueva] = useState("");

  const [precioGuardado, setPrecioGuardado] = useState("");
  const [cantidadGuardado, setCantidadGuardado] = useState("1");
  const [unidadGuardado, setUnidadGuardado] = useState("kg");
  const [categoriaGuardado, setCategoriaGuardado] = useState("Otros");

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
      const activa = pestana === "catalogo" ? catalogoTabRef.current : misTabRef.current;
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
      else setIngredients((data || []).map((item) => ({
        ...item,
        categoria: resolverCategoria(item),
      })));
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

  const categoriasPersonalizadas = Array.from(
    new Set(
      ingredients
        .map((item) => resolverCategoria(item))
        .filter((categoria) => !CATEGORIAS_USUARIO.includes(categoria))
    )
  ).sort((a, b) => a.localeCompare(b, "es"));

  const categoriasDisponibles = [...CATEGORIAS_USUARIO, ...categoriasPersonalizadas];

  const yaLoTiene = (nombre: string) =>
    ingredients.some((item) => normalizarNombre(item.nombre) === normalizarNombre(nombre));

  const ingredienteExistente = (nombre: string) =>
    ingredients.find((item) => normalizarNombre(item.nombre) === normalizarNombre(nombre));

  const esErrorDeCategoria = (message?: string) =>
    !!message && /categoria/i.test(message);

  const mostrarExito = (mensaje: string) => {
    setAdvertencia("");
    setExito(mensaje);
  };

  const cambiarPestana = (nueva: Pestana) => {
    if (nueva === pestana) return;
    setPestana(nueva);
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
      .select("id, nombre")
      .eq("user_id", user.id);
    const existente =
      (ingredientesActuales || []).find(
        (guardado) => normalizarNombre(guardado.nombre) === normalizarNombre(item.nombre)
      ) || ingredienteExistente(item.nombre);

    if (existente) {
      const cambios = {
        precio_compra: precioNum,
        cantidad_compra: cantidadNum,
        unidad_compra: unidadEdit,
        precio_por_unidad,
      };

      const { error: updateError } = await supabase
        .from("ingredients")
        .update(cambios)
        .eq("id", existente.id)
        .eq("user_id", user.id);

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

    let { data: insertado, error: insertError } = await supabase
      .from("ingredients")
      .insert(payload)
      .select("id")
      .single();

    if (insertError && esErrorDeCategoria(insertError.message)) {
      const { categoria: _categoria, ...sinCategoria } = payload;
      const retry = await supabase.from("ingredients").insert(sinCategoria).select("id").single();
      insertado = retry.data;
      insertError = retry.error;
    }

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
    const payload = {
      user_id: user.id,
      nombre: nombreNuevo.trim(),
      unidad_compra: unidadNuevo,
      precio_compra: precioNum,
      cantidad_compra: cantidadNum,
      precio_por_unidad,
      categoria: categoriaNueva,
    };

    let { data: insertado, error: insertError } = await supabase
      .from("ingredients")
      .insert(payload)
      .select("id")
      .single();

    if (insertError && esErrorDeCategoria(insertError.message)) {
      const { categoria: _categoria, ...sinCategoria } = payload;
      const retry = await supabase.from("ingredients").insert(sinCategoria).select("id").single();
      insertado = retry.data;
      insertError = retry.error;
    }

    if (insertError) {
      setError(insertError.message);
    } else {
      if (insertado?.id) guardarCategoriaLocal(insertado.id, categoriaNueva);
      setMostrarFormularioNuevo(false);
      setNombreNuevo("");
      setPrecioNuevo("");
      setCantidadNuevo("1");
      setCategoriaNuevo("Otros");
      setNombreCategoriaNueva("");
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

    const cambios = {
      precio_compra: precioNum,
      cantidad_compra: cantidadNum,
      unidad_compra: unidadGuardado,
      precio_por_unidad: precioNum / cantidadNum,
      categoria: categoriaGuardado,
    };

    let { error: updateError } = await supabase
      .from("ingredients")
      .update(cambios)
      .eq("id", item.id)
      .eq("user_id", user.id);

    if (updateError && esErrorDeCategoria(updateError.message)) {
      const { categoria: _categoria, ...sinCategoria } = cambios;
      const retry = await supabase
        .from("ingredients")
        .update(sinCategoria)
        .eq("id", item.id)
        .eq("user_id", user.id);
      updateError = retry.error;
    }

    if (updateError) {
      setError(updateError.message);
    } else {
      guardarCategoriaLocal(item.id, categoriaGuardado);
      setEditandoGuardado(null);
      setError(null);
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

  const clasePestana = (activa: boolean) =>
    `relative z-10 shrink-0 px-1 pb-3 text-sm font-medium transition-colors duration-200 ${
      activa
        ? "text-[#C45C26] hover:text-[#A34B1E]"
        : "text-gray-500 hover:text-gray-700"
    }`;

  const camposEdicionGuardado = (item: Ingredient) => (
    <div className="space-y-2">
      <div>
        <label className="block text-xs text-gray-600 mb-1">¿Cuánto te cuesta?</label>
        <input
          type="number"
          value={precioGuardado}
          onChange={(e) => setPrecioGuardado(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg text-sm"
        />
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
                <label className="block text-xs mb-1 text-gray-600">¿Cuánto te cuesta?</label>
                <input type="number" value={precioNuevo} onChange={(e) => setPrecioNuevo(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs mb-1 text-gray-600">¿Cuánto compras?</label>
                <input type="number" value={cantidadNuevo} onChange={(e) => setCantidadNuevo(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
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
          placeholder={pestana === "mis" ? "Buscar en mis ingredientes..." : "Buscar producto..."}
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
        ) : (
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
        )}
      </div>
    </div>
  );
}
