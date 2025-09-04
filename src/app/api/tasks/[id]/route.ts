import { supabase } from "@/lib/superbase-client";
import { NextResponse } from "next/server";

type Params = {
  params: { id: string };
};

// UPDATE task
export async function PATCH(req: Request, { params }: Params) {
  const { id } = params;
  const body = await req.json();
  const { title, description, image_url } = body;

  const { data, error } = await supabase
    .from("tasks")
    .update({ title, description, image_url })
    .eq("id", id)
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data[0]);
}

// DELETE task
export async function DELETE(req: Request, { params }: Params) {
  const { id } = params;

  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
