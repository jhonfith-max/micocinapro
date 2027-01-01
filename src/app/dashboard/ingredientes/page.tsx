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

export default function IngredientesPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [seleccionado, setSeleccionado] = useState<CatalogoItem | null>(null);

  const [nombre, setNombre] = useState("");
  const [unidad, setUnidad] = useState("kg");
  const [precio, setPrecio] = useState("");
  const [cantidad, setCantidad] = useState("1");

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

  const seleccionarDelCatalogo = (item: CatalogoItem) => {
    setSeleccionado(item);
    setNombre(item.nombre);
    setUnidad(item.unidad);
    setPrecio(item.precio_referencia.toString());
    setCantidad("1");
    setMostrarFormulario(true);
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const precioNum = parseFloat(precio);
    const cantidadNum = parseFloat(cantidad);
    if (!nombre || isNaN(precioNum) || isNaN(cantidadNum) || cantidadNum <= 0) {
      setError("Completa todos los campos correctamente");
      return;
    }

    const precio_por_unidad = precioNum / cantidadNum;

    const { error: insertError } = await supabase.from("ingredients").insert({
      user_id: user.id,
      nombre,
      unidad_compra: unidad,
      precio_compra: precioNum,
      cantidad_compra: cantidadNum,
      precio_por_unidad,
    });

    if (insertError) {
      setError(insertError.message);
    } else {
      setMostrarFormulario(false);
      setSeleccionado(null);
      setNombre("");
      setPrecio("");
      setCantidad("1");
      fetchIngredients();
    }
  };

  const precioPorUnidadMenor = (precio: number, unidad: string) => {
    const u = unidad.toLowerCase();
    if (u === "kg") return formatCOP(precio / 1000) + "/g";
    if (u === "litro") return formatCOP(precio / 1000) + "/ml";
    return formatCOP(precio) + "/" + unidad;
  };

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Ingredientes</h1>
        <p className="text-gray-500 text-sm mt-1">Haz clic en un producto para cambiar el precio y agregarlo</p>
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

      {/* Catálogo por categorías con emoji */}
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
                <button
                  key={item.id}
                  onClick={() => seleccionarDelCatalogo(item)}
                  className="text-left p-4 border border-gray-200 rounded-xl hover:border-green-600 hover:bg-green-50 transition"
                >
                  <p className="font-medium">{item.nombre}</p>
                  <p className="text-sm text-gray-600 mt-1">{formatCOP(item.precio_referencia)} / {item.unidad}</p>
                  <p className="text-xs text-green-700">{precioPorUnidadMenor(item.precio_referencia, item.unidad)}</p>
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {/* Formulario para cambiar precio y agregar */}
      {mostrarFormulario && (
        <form onSubmit={guardar} className="bg-white border border-gray-200 rounded-2xl p-6 mt-6 mb-10">
          <h2 className="font-semibold mb-4">Ajustar precio y agregar</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">Nombre</label>
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} required className="w-full px-4 py-2.5 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm mb-1">Unidad</label>
              <select value={unidad} onChange={(e) => setUnidad(e.target.value)} className="w-full px-4 py-2.5 border rounded-lg">
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="litro">litro</option>
                <option value="ml">ml</option>
                <option value="unidad">unidad</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Precio (puedes cambiarlo)</label>
              <input type="number" value={precio} onChange={(e) => setPrecio(e.target.value)} required className="w-full px-4 py-2.5 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm mb-1">Cantidad que compras</label>
              <input type="number" value={cantidad} onChange={(e) => setCantidad(e.target.value)} required className="w-full px-4 py-2.5 border rounded-lg" />
            </div>
          </div>
          {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
          <div className="flex gap-3 mt-5">
            <button type="submit" className="px-5 py-2.5 bg-green-700 text-white rounded-lg">Guardar</button>
            <button type="button" onClick={() => setMostrarFormulario(false)} className="px-5 py-2.5 border rounded-lg">Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}