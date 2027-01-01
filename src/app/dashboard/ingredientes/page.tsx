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

export default function IngredientesPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [seleccionado, setSeleccionado] = useState<CatalogoItem | null>(null);

  // Formulario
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

  const filtrados = CATALOGO.filter((item) =>
    item.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const seleccionarDelCatalogo = (item: CatalogoItem) => {
    setSeleccionado(item);
    setNombre(item.nombre);
    setUnidad(item.unidad);
    setPrecio(item.precio_referencia.toString());
    setCantidad("1");
    setMostrarFormulario(true);
    setBusqueda("");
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

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ingredientes</h1>
          <p className="text-gray-500 text-sm mt-1">Busca en el catálogo o agrega el tuyo</p>
        </div>
        <button
          onClick={() => {
            setMostrarFormulario(true);
            setSeleccionado(null);
            setNombre("");
            setPrecio("");
            setUnidad("kg");
            setCantidad("1");
          }}
          className="px-4 py-2.5 bg-green-700 text-white text-sm rounded-xl"
        >
          + Agregar nuevo
        </button>
      </div>

      {/* Buscador del catálogo */}
      <div className="mb-8">
        <label className="block text-sm font-medium mb-2">Buscar en el catálogo</label>
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Escribe el nombre (ej: papa, pollo, queso...)"
          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-600 outline-none"
        />
        {busqueda && (
          <div className="mt-2 bg-white border border-gray-200 rounded-xl max-h-64 overflow-y-auto">
            {filtrados.length === 0 ? (
              <p className="p-4 text-sm text-gray-500">No se encontró. Puedes agregarlo manualmente.</p>
            ) : (
              filtrados.map((item) => (
                <button
                  key={item.id}
                  onClick={() => seleccionarDelCatalogo(item)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 flex justify-between items-center"
                >
                  <div>
                    <p className="font-medium">{item.nombre}</p>
                    <p className="text-xs text-gray-500">{item.categoria} · {item.unidad}</p>
                  </div>
                  <p className="text-sm font-medium text-green-700">{formatCOP(item.precio_referencia)}</p>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Formulario */}
      {mostrarFormulario && (
        <form onSubmit={guardar} className="bg-white border border-gray-200 rounded-2xl p-6 mb-8">
          <h2 className="font-semibold mb-4">{seleccionado ? "Confirmar y agregar" : "Nuevo ingrediente"}</h2>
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
              <label className="block text-sm mb-1">Precio de compra</label>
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

      {/* Lista de ingredientes del usuario */}
      {loading ? (
        <p>Cargando...</p>
      ) : ingredients.length === 0 ? (
        <p className="text-gray-500">Aún no tienes ingredientes. Busca en el catálogo arriba.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-sm font-medium text-gray-600">Producto</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-600">Precio compra</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-600">Presentación</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-600">Precio unitario</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {ingredients.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{item.nombre}</td>
                  <td className="px-6 py-4">{formatCOP(item.precio_compra)}</td>
                  <td className="px-6 py-4">{item.cantidad_compra} {item.unidad_compra}</td>
                  <td className="px-6 py-4">{formatCOP(item.precio_por_unidad)} / {item.unidad_compra}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}