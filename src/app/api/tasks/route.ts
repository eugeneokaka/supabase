import { supabase } from "@/lib/superbase-client";
import { NextResponse } from "next/server";

// GET all tasks
export async function GET() {
  const { data, error } = await supabase.from("tasks").select("*");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// CREATE task
export async function POST(req: Request) {
  const body = await req.json();
  const { title, description, image_url } = body; // 👈 accept image_url

  const { data, error } = await supabase
    .from("tasks")
    .insert([{ title, description, image_url }])
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data[0]);
}
