"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/supabase-client";
import type { User } from "@supabase/supabase-js"; // ✅ Import Supabase's User type

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) setUser(user);
    };
    getUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);
  console.log(user);
  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <nav className="flex justify-between items-center p-4 bg-gray-800 text-white">
      <Link href="/" className="text-xl font-bold">
        MyApp
      </Link>
      <div className="flex gap-4">
        {user ? (
          <>
            <span>
              Hi, {user.user_metadata?.full_name || user.email?.split("@")[0]}
            </span>
            <button onClick={signOut} className="px-3 py-1 bg-red-500 rounded">
              Sign Out
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="hover:underline">
              Login
            </Link>
            <Link href="/signup" className="hover:underline">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
