"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditarPruebaRedirectPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id || "");

  useEffect(() => {
    if (id) router.replace(`/dashboard/rendimientos/${id}`);
  }, [id, router]);

  return <p className="text-[#6B6560]">Cargando...</p>;
}
