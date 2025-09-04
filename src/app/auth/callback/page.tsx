"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase-client";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.push("/"); // logged in
      } else {
        router.push("/login"); // failed
      }
    });
  }, [router]);

  return <p>Finishing sign in...</p>;
}
