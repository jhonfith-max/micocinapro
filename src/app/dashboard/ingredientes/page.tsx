"use client";

import { useEffect, useState } from "react";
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
};

const EMOJIS: Record<string, string> = {
  Carnes: "🥩",
  Charcutería: "🥓",
  Lácteos: "🧀",
  Vegetales: "🥬",
  Granos: "🌾",
  Frutas: "🍓",
};

const UNIDADES = [
  "kg",
  "g",
  "litro",
  "ml",
  "libra",
  "unidad",
  "docena",
];

export default function IngredientesPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [editando, setEditando] = useState<string | null>(null);
  const [mostrarFormularioNuevo, setMostrarFormularioNuevo] = useState(false);

  const [precioEdit, setPrecioEdit] = useState("");
  const [cantidadEdit, setCantidadEdit] = useState("1");
  const [unidadEdit, setUnidadEdit] = useState("kg");

  const [nombreNuevo, setNombreNuevo] = useState("");
  const [unidadNuevo, setUnidadNuevo] = useState("kg");
  const [precioNuevo, setPrecioNuevo] = useState("");
  const [cantidadNuevo, setCantidadNuevo] = useState("1");

  useEffect(() => {
    fetchIngredients();
  }, []);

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
      else setIngredients(data || []);
    } catch (err) {
      setError("Error al cargar los ingredientes");
    } finally {
      setLoading(false);
    }
  };

  const categorias = Array.from(new Set(CATALOGO.map((i) => i.categoria)));

  const iniciarEdicion = (item: CatalogoItem) => {
    setEditando(item.id);
    setPrecioEdit(item.precio_referencia.toString());
    setCantidadEdit("1");
    setUnidadEdit(item.unidad);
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

    const { error: insertError } = await supabase.from("ingredients").insert({
      user_id: user.id,
      nombre: item.nombre,
      unidad_compra: unidadEdit,
      precio_compra: precioNum,
      cantidad_compra: cantidadNum,
      precio_por_unidad,
    });

    if (insertError) {
      setError(insertError.message);
    } else {
      setEditando(null);
      setError(null);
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

    const precio_por_unidad = precioNum / cantidadNum;

    const { error: insertError } = await supabase.from("ingredients").insert({
      user_id: user.id,
      nombre: nombreNuevo,
      unidad_compra: unidadNuevo,
      precio_compra: precioNum,
      cantidad_compra: cantidadNum,
      precio_por_unidad,
    });

    if (insertError) {
      setError(insertError.message);
    } else {
      setMostrarFormularioNuevo(false);
      setNombreNuevo("");
      setPrecioNuevo("");
      setCantidadNuevo("1");
      fetchIngredients();
    }
  };

  const precioPorUnidadMenor = (precio: number, unidad: string) => {
    const u = unidad.toLowerCase();
    if (u === "kg") return formatCOP(precio / 1000) + "/g";
    if (u === "litro") return formatCOP(precio / 1000) + "/ml";
    if (u === "libra") return formatCOP(precio / 453.6) + "/g";
    return formatCOP(precio) + "/" + unidad;
  };

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Ingredientes</h1>
        <p className="text-gray-500 text-sm mt-1">Haz clic en un producto para cambiar el precio y agregarlo</p>
      </div>

      <div className="mb-6">
        {!mostrarFormularioNuevo ? (
          <button
            onClick={() => setMostrarFormularioNuevo(true)}
            className="text-sm text-green-700 font-medium"
          >
            + Agregar un producto que no está en el catálogo
          </button>
        ) : (
          <form onSubmit={guardarNuevo} className="bg-white border border-gray-200 rounded-2xl p-5">
            <h3 className="font-semibold mb-3">Agregar producto nuevo</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs mb-1 text-gray-600">Nombre del producto</label>
                <input value={nombreNuevo} onChange={(e) => setNombreNuevo(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm" />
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
                <label className="block text-xs mb-1 text-gray-600">Precio de compra</label>
                <input type="number" value={precioNuevo} onChange={(e) => setPrecioNuevo(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs mb-1 text-gray-600">Cantidad que compras</label>
                <input type="number" value={cantidadNuevo} onChange={(e) => setCantidadNuevo(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="px-4 py-2 bg-green-700 text-white text-sm rounded-lg">Guardar</button>
              <button type="button" onClick={() => setMostrarFormularioNuevo(false)} className="px-4 py-2 border text-sm rounded-lg">Cancelar</button>
            </div>
          </form>
        )}
      </div>

      <div className="mb-6">
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar producto..."
          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-600 outline-none"
        />
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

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
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {items.map((item) => (
                <div key={item.id} className="p-4 border border-gray-200 rounded-xl bg-white">
                  {editando === item.id ? (
                    <div>
                      <p className="font-medium mb-3">{item.nombre}</p>
                      <div className="space-y-2">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Precio de compra</label>
                          <input
                            type="number"
                            value={precioEdit}
                            onChange={(e) => setPrecioEdit(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Cantidad que compras</label>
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
                            className="flex-1 py-2 bg-green-700 text-white text-sm rounded-lg"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={() => setEditando(null)}
                            className="px-3 py-2 border text-sm rounded-lg"
                          >
                            X
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => iniciarEdicion(item)} className="w-full text-left">
                      <p className="font-medium">{item.nombre}</p>
                      <p className="text-sm text-gray-600 mt-1">{formatCOP(item.precio_referencia)} / {item.unidad}</p>
                      <p className="text-xs text-green-700">{precioPorUnidadMenor(item.precio_referencia, item.unidad)}</p>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
