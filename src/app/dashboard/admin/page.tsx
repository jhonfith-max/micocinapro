"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const ADMIN_EMAIL = "jhonfith@gmail.com";

type Profile = {
  id: string;
  email: string | null;
  nombre_restaurante: string | null;
  nombre_responsable: string | null;
  premium: boolean | null;
};

export default function AdminPage() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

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
      setProfiles(data || []);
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

  if (!allowed) {
    return <p className="text-sm text-[#6B6560]">Cargando...</p>;
  }

  return (
    <div className="max-w-4xl">
      <p className="text-xs uppercase tracking-widest text-[#C45C26]">Administración</p>
      <h1 className="text-2xl sm:text-3xl font-semibold mt-1">Perfiles</h1>
      <p className="text-[#6B6560] mt-1 mb-6 text-sm">Activa o desactiva el acceso premium de cada restaurante.</p>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      {loading && <p className="text-sm text-[#6B6560]">Cargando perfiles...</p>}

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
  );
}
