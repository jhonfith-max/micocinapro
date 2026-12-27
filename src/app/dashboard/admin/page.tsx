"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const ADMIN_EMAIL = "jhonfith@gmail.com";
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

type Profile = {
  id: string;
  email: string | null;
  nombre_restaurante: string | null;
  nombre_responsable: string | null;
  premium: boolean | null;
};

type ActivationCode = {
  id: string;
  code: string;
  used: boolean;
  used_by: string | null;
  created_at: string;
  usuario: { email: string | null; nombre_restaurante: string | null } | null;
};

function generarCodigo() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => ALFABETO[byte % ALFABETO.length]).join("");
}

function nombreUsuario(usuario: ActivationCode["usuario"], usedBy: string | null) {
  return usuario?.nombre_restaurante || usuario?.email || usedBy || "Usuario";
}

export default function AdminPage() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [codes, setCodes] = useState<ActivationCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [codigoManual, setCodigoManual] = useState("");
  const [creando, setCreando] = useState(false);
  const [mensajeCodigo, setMensajeCodigo] = useState<string | null>(null);

  const cargarCodigos = async (lista: Profile[]) => {
    const { data, error: codesError } = await supabase
      .from("activation_codes")
      .select("id, code, used, used_by, created_at")
      .order("created_at", { ascending: false });
    if (codesError) {
      setError(codesError.message);
      setCodes([]);
      return;
    }

    const porId = new Map(lista.map((profile) => [profile.id, profile]));
    const faltantes = Array.from(
      new Set((data || []).map((item) => item.used_by).filter((id): id is string => !!id && !porId.has(id)))
    );

    if (faltantes.length > 0) {
      const { data: extras } = await supabase
        .from("profiles")
        .select("id, email, nombre_restaurante, nombre_responsable, premium")
        .in("id", faltantes);
      for (const profile of extras || []) porId.set(profile.id, profile);
    }

    setCodes(
      (data || []).map((item) => ({
        ...item,
        usuario: item.used_by ? porId.get(item.used_by) || null : null,
      }))
    );
  };

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || (user.email || "").toLowerCase() !== ADMIN_EMAIL) {
        router.replace("/dashboard");
        return;
      }

      setAllowed(true);
      const { data, error: queryError } = await supabase
        .from("profiles")
        .select("id, email, nombre_restaurante, nombre_responsable, premium")
        .order("email");

      if (queryError) setError(queryError.message);
      const lista = data || [];
      setProfiles(lista);
      await cargarCodigos(lista);
      setLoading(false);
    };

    load();
  }, [router]);

  const togglePremium = async (profile: Profile) => {
    const next = !profile.premium;
    setSavingId(profile.id);
    setError(null);

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ premium: next })
      .eq("id", profile.id);

    setSavingId(null);
    if (updateError) {
      setError(updateError.message);
      return;
    }

    setProfiles((prev) => prev.map((item) => (item.id === profile.id ? { ...item, premium: next } : item)));
  };

  const crearCodigo = async (manual: boolean) => {
    const code = (manual ? codigoManual : generarCodigo()).trim().toUpperCase();
    if (!code) {
      setError("Escribe un código o genera uno.");
      return;
    }

    setCreando(true);
    setError(null);
    setMensajeCodigo(null);
    const { error: insertError } = await supabase.from("activation_codes").insert({ code });
    setCreando(false);

    if (insertError) {
      setError(insertError.message.includes("duplicate") || insertError.code === "23505" ? "Ese código ya existe." : insertError.message);
      return;
    }

    setCodigoManual("");
    setMensajeCodigo("Código creado: " + code);
    await cargarCodigos(profiles);
  };

  if (!allowed) {
    return <p className="text-sm text-[#6B6560]">Cargando...</p>;
  }

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#C45C26]">Administración</p>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1">Perfiles</h1>
        <p className="text-[#6B6560] mt-1 mb-6 text-sm">Activa o desactiva el acceso premium de cada restaurante.</p>

        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
        {loading && <p className="text-sm text-[#6B6560]">Cargando...</p>}

        {!loading && (
          <div className="bg-white border border-[#E8E4DF] rounded-2xl overflow-hidden">
            {profiles.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#6B6560]">No hay perfiles.</p>
            ) : (
              profiles.map((profile) => (
                <div
                  key={profile.id}
                  className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E8E4DF] last:border-0"
                >
                  <div>
                    <p className="font-medium">{profile.nombre_restaurante || "Sin restaurante"}</p>
                    <p className="text-sm text-[#6B6560] mt-0.5">{profile.nombre_responsable || "Sin responsable"}</p>
                    <p className="text-xs text-[#6B6560] mt-0.5">{profile.email || "Sin email"}</p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <span className={"text-sm font-medium " + (profile.premium ? "text-[#C45C26]" : "text-[#6B6560]")}>
                      {profile.premium ? "Premium: true" : "Premium: false"}
                    </span>
                    <button
                      type="button"
                      disabled={savingId === profile.id}
                      onClick={() => togglePremium(profile)}
                      className="px-4 py-2 bg-[#C45C26] text-white hover:bg-[#A34B1E] text-sm rounded-xl disabled:opacity-50"
                    >
                      {savingId === profile.id ? "Guardando..." : profile.premium ? "Quitar premium" : "Dar premium"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-semibold">Códigos de activación</h2>
        <p className="text-[#6B6560] mt-1 mb-4 text-sm">Genera un código de 8 caracteres o escribe uno manual.</p>
        <div className="bg-white border border-[#E8E4DF] rounded-2xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={codigoManual}
              onChange={(e) => setCodigoManual(e.target.value.toUpperCase())}
              placeholder="Código manual"
              className="flex-1 px-4 py-2.5 border border-[#E8E4DF] rounded-xl text-sm"
            />
            <button
              type="button"
              disabled={creando}
              onClick={() => crearCodigo(true)}
              className="px-4 py-2.5 border border-[#E8E4DF] rounded-xl text-sm disabled:opacity-50"
            >
              Guardar código
            </button>
            <button
              type="button"
              disabled={creando}
              onClick={() => crearCodigo(false)}
              className="px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] rounded-xl text-sm disabled:opacity-50"
            >
              {creando ? "Creando..." : "Generar código"}
            </button>
          </div>
          {mensajeCodigo && <p className="text-sm text-[#C45C26]">{mensajeCodigo}</p>}
        </div>

        <div className="bg-white border border-[#E8E4DF] rounded-2xl overflow-hidden mt-4">
          {!loading && codes.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#6B6560]">Aún no hay códigos.</p>
          ) : (
            codes.map((item) => (
              <div key={item.id} className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E8E4DF] last:border-0">
                <p className="font-medium tracking-wide">{item.code}</p>
                <div className="text-sm text-[#6B6560] sm:text-right">
                  <p>{item.used ? "Usado" : "Disponible"}</p>
                  {item.used && (
                    <p className="text-xs mt-0.5">
                      {nombreUsuario(item.usuario, item.used_by)}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
