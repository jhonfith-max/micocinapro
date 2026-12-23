"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export const LIMITE_RECETAS = 5;
export const MENSAJE_PREMIUM = "Ya costeaste 5 platos. Activa MiCocinaPro para costear toda tu carta y descargar tus fichas.";

export async function leerPremium() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, premium: false };
  const { data } = await supabase.from("profiles").select("premium").eq("id", user.id).maybeSingle();
  return { user, premium: !!data?.premium };
}

export function AvisoPremium() {
  return (
    <div className="bg-white border border-[#E8E4DF] rounded-2xl p-5 print:hidden">
      <p className="text-sm text-[#1C1B19]">{MENSAJE_PREMIUM}</p>
      <a href="/dashboard/activar" className="inline-block mt-4 px-4 py-2.5 bg-[#C45C26] text-white hover:bg-[#A34B1E] text-sm rounded-xl">
        Activar ahora
      </a>
    </div>
  );
}

export function useDescargaPdf() {
  const [premium, setPremium] = useState<boolean | null>(null);
  const [aviso, setAviso] = useState(false);

  useEffect(() => {
    leerPremium().then((result) => setPremium(result.premium));
  }, []);

  const intentarDescarga = () => {
    if (premium) window.print();
    else if (premium === false) setAviso(true);
  };

  return { intentarDescarga, aviso, listo: premium !== null };
}
