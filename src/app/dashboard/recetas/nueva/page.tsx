"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { costoIngredienteEnReceta, formatCOP } from "@/lib/utils";
import { AvisoPremium, leerPremium, LIMITE_RECETAS } from "@/components/AvisoPremium";
import { buscarIngredientePorNombre, platoPorId } from "@/lib/catalogoPlatos";

type Ingredient = { id: string; nombre: string; precio_compra: number; cantidad_compra: number; unidad_compra: string; precio_por_unidad: number; rendimiento?: number };
type PrepRecipe = { id: string; nombre: string; costo_porcion: number };
type RecipeItem = { ingredient_id: string; nombre: string; cantidad: number; unidad: string; costo: number; tipo_uso: string };
type PrepItem = { component_recipe_id: string; nombre: string; cantidad: number; costo: number };

function NuevaRecetaForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const platoId = searchParams.get("plato") || "";
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [preps, setPreps] = useState<PrepRecipe[]>([]);
  const [items, setItems] = useState<RecipeItem[]>([]);
  const [prepItems, setPrepItems] = useState<PrepItem[]>([]);
  const [form, setForm] = useState({
    nombre: "", instrucciones: "", alergenos: "", pcc: "", precio_venta: "", peso_porcion: "", porciones: "1",
  });
  const [foto, setFoto] = useState<File | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState<Ingredient | null>(null);
  const [cantidad, setCantidad] = useState("");
  const [unidad, setUnidad] = useState("g");
  const [tipoUso, setTipoUso] = useState<"crudo" | "limpio">("crudo");
  const [busquedaPrep, setBusquedaPrep] = useState("");
  const [seleccionadoPrep, setSeleccionadoPrep] = useState<PrepRecipe | null>(null);
  const [cantidadPrep, setCantidadPrep] = useState("1");
  const [loading, setLoading] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);
  const [revisando, setRevisando] = useState(true);
  const [errorGuardar, setErrorGuardar] = useState("");

  const precargarPlato = (lista: Ingredient[]) => {
    const plato = platoPorId(platoId);
    if (!plato) return;
    setForm((prev) => ({ ...prev, nombre: plato.nombre, porciones: String(plato.porciones || 1) }));
    setItems(plato.ingredientes.map((sugerido) => {
      const encontrado = buscarIngredientePorNombre(lista, sugerido.nombre);
      return {
        ingredient_id: encontrado?.id || "",
        nombre: sugerido.nombre,
        cantidad: sugerido.cantidad,
        unidad: "g",
        costo: encontrado ? costoIngredienteEnReceta(encontrado, sugerido.cantidad, "g") : 0,
        tipo_uso: "crudo",
      };
    }));
  };

  useEffect(() => {
    const load = async () => {
      const { user, premium } = await leerPremium();
      if (!user) {
        precargarPlato([]);
        setRevisando(false);
        return;
      }
      if (!premium) {
        const { count } = await supabase
          .from("recipes")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("es_preparacion", false);
        if ((count || 0) >= LIMITE_RECETAS) setBloqueado(true);
      }
      setRevisando(false);
      const { data: ings } = await supabase.from("ingredients").select("id, nombre, precio_compra, cantidad_compra, unidad_compra, precio_por_unidad").eq("user_id", user.id);
      const { data: yields } = await supabase.from("yield_tests").select("ingredient_id, porcentaje_rendimiento").eq("user_id", user.id);
      const yieldMap: Record<string, number> = {};
      yields?.forEach((y: any) => { if (y.ingredient_id && y.porcentaje_rendimiento) yieldMap[y.ingredient_id] = y.porcentaje_rendimiento; });
      setIngredients((ings || []).map((i: any) => ({ ...i, rendimiento: yieldMap[i.id] })));
      const { data: pr } = await supabase.from("recipes").select("id, nombre, costo_porcion").eq("user_id", user.id).eq("es_preparacion", true);
      setPreps(pr || []);
      precargarPlato((ings || []).map((i: any) => ({ ...i, rendimiento: yieldMap[i.id] })));
    };
    load();
  }, [platoId]);

  const filtrados = ingredients.filter((i) => i.nombre.toLowerCase().includes(busqueda.toLowerCase()));
  const filtradosPrep = preps.filter((p) => p.nombre.toLowerCase().includes(busquedaPrep.toLowerCase()));
  const costoTotal = items.reduce((s, i) => s + i.costo, 0) + prepItems.reduce((s, i) => s + i.costo, 0);
  const foodCost = form.precio_venta ? Math.round((costoTotal / Number(form.precio_venta)) * 100) : 0;

  const agregarIng = () => {
    if (!seleccionado || !cantidad) return;
    let costo = costoIngredienteEnReceta(seleccionado, Number(cantidad), unidad);
    if (tipoUso === "limpio" && seleccionado.rendimiento) costo = costo / (seleccionado.rendimiento / 100);
    setItems([...items, { ingredient_id: seleccionado.id, nombre: seleccionado.nombre, cantidad: Number(cantidad), unidad, costo, tipo_uso: tipoUso }]);
    setSeleccionado(null); setCantidad(""); setBusqueda(""); setTipoUso("crudo");
  };

  const agregarPrep = () => {
    if (!seleccionadoPrep) return;
    setPrepItems([...prepItems, { component_recipe_id: seleccionadoPrep.id, nombre: seleccionadoPrep.nombre, cantidad: Number(cantidadPrep), costo: seleccionadoPrep.costo_porcion * Number(cantidadPrep) }]);
    setSeleccionadoPrep(null); setCantidadPrep("1"); setBusquedaPrep("");
  };

  const quitarIng = (i: number) => setItems(items.filter((_, idx) => idx !== i));

  const actualizarCantidad = (index: number, cantidadNueva: number) => {
    setItems(items.map((item, idx) => {
      if (idx !== index) return item;
      const ing = ingredients.find((ingrediente) => ingrediente.id === item.ingredient_id);
      return {
        ...item,
        cantidad: cantidadNueva,
        costo: ing ? costoIngredienteEnReceta(ing, cantidadNueva, item.unidad) : 0,
      };
    }));
  };

  const vincularIngrediente = (index: number, ingredientId: string) => {
    const ing = ingredients.find((ingrediente) => ingrediente.id === ingredientId);
    setItems(items.map((item, idx) => {
      if (idx !== index) return item;
      return {
        ...item,
        ingredient_id: ing?.id || "",
        costo: ing ? costoIngredienteEnReceta(ing, item.cantidad, item.unidad) : 0,
      };
    }));
  };
  const quitarPrep = (i: number) => setPrepItems(prepItems.filter((_, idx) => idx !== i));

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { user, premium } = await leerPremium();
    if (!user) {
      setErrorGuardar("Inicia sesión para guardar esta receta.");
      setLoading(false);
      return;
    }
    if (!premium) {
      const { count } = await supabase
        .from("recipes")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("es_preparacion", false);
      if ((count || 0) >= LIMITE_RECETAS) {
        setBloqueado(true);
        setLoading(false);
        return;
      }
    }
    let fotoUrl = null;
    if (foto) {
      const path = `${user.id}/${Date.now()}-${foto.name}`;
      const { data: upload } = await supabase.storage.from("fotos").upload(path, foto);
      if (upload) {
        const { data: url } = supabase.storage.from("fotos").getPublicUrl(path);
        fotoUrl = url.publicUrl;
      }
    }
    if (items.some((i) => !i.ingredient_id)) {
      setErrorGuardar("Vincula cada ingrediente sugerido con uno de Mis ingredientes antes de guardar.");
      setLoading(false);
      return;
    }
    setErrorGuardar("");
    const { data: rec } = await supabase.from("recipes").insert({
      user_id: user.id, nombre: form.nombre, instrucciones: form.instrucciones, alergenos: form.alergenos, pcc: form.pcc,
      precio_venta: form.precio_venta ? Number(form.precio_venta) : null, peso_porcion: form.peso_porcion ? Number(form.peso_porcion) : null,
      porciones: Number(form.porciones) || 1, costo_total: costoTotal, costo_porcion: costoTotal / (Number(form.porciones) || 1),
      es_preparacion: false, foto: fotoUrl,
    }).select().single();
    if (rec && items.length) {
      await supabase.from("recipe_ingredients").insert(items.map((i) => ({ recipe_id: rec.id, ingredient_id: i.ingredient_id, cantidad: i.cantidad, unidad: i.unidad, costo: i.costo, tipo_uso: i.tipo_uso })));
    }
    if (rec && prepItems.length) {
      await supabase.from("recipe_components").insert(prepItems.map((p) => ({ recipe_id: rec.id, component_recipe_id: p.component_recipe_id, cantidad: p.cantidad, costo: p.costo })));
    }
    setLoading(false);
    router.push("/dashboard/recetas");
  };

  if (revisando) {
    return <p className="text-sm text-[#6B6560]">Cargando...</p>;
  }

  if (bloqueado) {
    return (
      <div className="max-w-xl">
        <h1 className="text-2xl font-semibold mb-4">Nueva receta</h1>
        <AvisoPremium />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold">Nueva receta</h1>
      <p className="text-[#6B6560] text-sm mt-1 mb-6">
        {platoId ? "Ajusta las cantidades sugeridas y guarda el costo de este plato." : "Arma el plato con tus ingredientes y conoce su costo real."}
      </p>
      <form onSubmit={guardar} className="space-y-4">
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Nombre</label>
          <input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full px-4 py-2.5 border rounded-lg" />
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Porciones</label>
          <input type="number" value={form.porciones} onChange={(e) => setForm({ ...form, porciones: e.target.value })} className="w-full px-4 py-2.5 border rounded-lg" />
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Precio de venta</label>
          <input type="number" value={form.precio_venta} onChange={(e) => setForm({ ...form, precio_venta: e.target.value })} className="w-full px-4 py-2.5 border rounded-lg" />
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Peso final aproximado (g)</label>
          <input type="number" value={form.peso_porcion} onChange={(e) => setForm({ ...form, peso_porcion: e.target.value })} className="w-full px-4 py-2.5 border rounded-lg" />
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Foto del plato</label>
          <input type="file" accept="image/*" onChange={(e) => setFoto(e.target.files?.[0] || null)} className="w-full text-sm" />
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Agregar ingrediente</label>
          <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar ingrediente..." className="w-full px-4 py-2.5 border rounded-lg" />
          {busqueda && filtrados.length > 0 && (
            <div className="border rounded-lg mt-1 max-h-40 overflow-auto">
              {filtrados.map((i) => (
                <button type="button" key={i.id} onClick={() => { setSeleccionado(i); setBusqueda(i.nombre); }} className="block w-full text-left px-3 py-2 hover:bg-[#F6F4F1] text-sm">{i.nombre}{i.rendimiento ? ` (${i.rendimiento}%)` : ""}</button>
              ))}
            </div>
          )}
          {seleccionado && seleccionado.rendimiento && (
            <div className="flex gap-2 mt-2">
              <button type="button" onClick={() => setTipoUso("crudo")} className={`px-3 py-1 text-sm rounded ${tipoUso === "crudo" ? "bg-[#C45C26] text-white hover:bg-[#A34B1E]" : "bg-[#F6F4F1]"}`}>Como lo compré</button>
              <button type="button" onClick={() => setTipoUso("limpio")} className={`px-3 py-1 text-sm rounded ${tipoUso === "limpio" ? "bg-[#C45C26] text-white hover:bg-[#A34B1E]" : "bg-[#F6F4F1]"}`}>Ya limpio ({seleccionado.rendimiento}%)</button>
            </div>
          )}
          {seleccionado && (
            <div className="flex gap-2 mt-2">
              <input type="number" value={cantidad} onChange={(e) => setCantidad(e.target.value)} placeholder="Cantidad" className="flex-1 px-3 py-2 border rounded-lg" />
              <select value={unidad} onChange={(e) => setUnidad(e.target.value)} className="px-3 py-2 border rounded-lg">
                <option value="g">g</option><option value="ml">ml</option><option value="unidad">unidad</option>
              </select>
              <button type="button" onClick={agregarIng} className="px-4 py-2 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm">Agregar</button>
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Agregar subreceta</label>
          <input value={busquedaPrep} onChange={(e) => setBusquedaPrep(e.target.value)} placeholder="Buscar subreceta..." className="w-full px-4 py-2.5 border rounded-lg" />
          {busquedaPrep && filtradosPrep.length > 0 && (
            <div className="border rounded-lg mt-1 max-h-40 overflow-auto">
              {filtradosPrep.map((p) => (
                <button type="button" key={p.id} onClick={() => { setSeleccionadoPrep(p); setBusquedaPrep(p.nombre); }} className="block w-full text-left px-3 py-2 hover:bg-[#F6F4F1] text-sm">{p.nombre}</button>
              ))}
            </div>
          )}
          {seleccionadoPrep && (
            <div className="flex gap-2 mt-2">
              <input type="number" value={cantidadPrep} onChange={(e) => setCantidadPrep(e.target.value)} placeholder="Porciones" className="flex-1 px-3 py-2 border rounded-lg" />
              <button type="button" onClick={agregarPrep} className="px-4 py-2 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm">Agregar</button>
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Qué lleva</label>
          {items.map((item, i) => (
            <div key={"i" + i} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-2 text-sm border-b">
              <span>
                {item.nombre}
                {item.tipo_uso === "limpio" ? " (limpio)" : ""}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {!item.ingredient_id && ingredients.length > 0 && (
                  <select
                    value=""
                    onChange={(e) => vincularIngrediente(i, e.target.value)}
                    className="px-2 py-1 border rounded-lg text-sm"
                  >
                    <option value="">Elegir de Mis ingredientes</option>
                    {ingredients.map((ing) => (
                      <option key={ing.id} value={ing.id}>{ing.nombre}</option>
                    ))}
                  </select>
                )}
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={item.cantidad}
                  onChange={(e) => actualizarCantidad(i, Number(e.target.value))}
                  className="w-20 px-2 py-1 border rounded-lg"
                />
                <span>{item.unidad}</span>
                <span>{formatCOP(item.costo)}</span>
                <button type="button" onClick={() => quitarIng(i)} className="text-[#6B6560]">×</button>
              </div>
            </div>
          ))}
          {items.some((item) => !item.ingredient_id) && (
            <p className="mt-2 text-sm text-[#C45C26]">Algunos ingredientes sugeridos aún no están en Mis ingredientes. Elige el equivalente o agrégalos para calcular el costo.</p>
          )}
          {errorGuardar && <p className="mt-2 text-sm text-[#C45C26]">{errorGuardar}</p>}
          {prepItems.map((item, i) => (
            <div key={"p" + i} className="flex justify-between items-center py-1 text-sm border-b">
              <span>{item.nombre}: {item.cantidad} porción</span>
              <div className="flex items-center gap-2"><span>{formatCOP(item.costo)}</span><button type="button" onClick={() => quitarPrep(i)} className="text-[#6B6560]">×</button></div>
            </div>
          ))}
          <p className="mt-2 text-sm font-medium">Costo total: {formatCOP(costoTotal)}</p>
          {form.precio_venta && <p className="text-sm">Food cost: {foodCost}%</p>}
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Instrucciones</label>
          <textarea value={form.instrucciones} onChange={(e) => setForm({ ...form, instrucciones: e.target.value })} rows={4} className="w-full px-4 py-2.5 border rounded-lg" />
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Alérgenos</label>
          <input type="text" value={form.alergenos} onChange={(e) => setForm({ ...form, alergenos: e.target.value })} placeholder="Ej: Contiene lácteos, gluten" className="w-full px-4 py-2.5 border rounded-lg" />
        </div>
        <div>
          <label className="block text-sm text-[#6B6560] mb-1">Puntos Críticos (PCC)</label>
          <input type="text" value={form.pcc} onChange={(e) => setForm({ ...form, pcc: e.target.value })} placeholder="Ej: Centro de la carne a 75°C" className="w-full px-4 py-2.5 border rounded-lg" />
        </div>
        <button disabled={loading} className="px-6 py-3 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl">{loading ? "Guardando..." : "Guardar"}</button>
      </form>
    </div>
  );
}

export default function NuevaRecetaPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[#6B6560]">Cargando...</p>}>
      <NuevaRecetaForm />
    </Suspense>
  );
}