import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
    const { data, error } = await supabase
        .from("messages")
        .select("*")
        .gt("expires_at", new Date().toISOString());

    if (error) {
        return NextResponse.json(
            { error: "Failed to retrieve messages" },
            { status: 500 }
        );
    }

    return NextResponse.json(data);
}

export async function POST(request: Request) {
    const body = await request.json().catch(() => null);

    if (
        typeof body?.content !== "string" ||
        !body.content.trim() ||
        body.content.length > 200
    ) {
        return NextResponse.json(
            { error: "Invalid message content" },
            { status: 400 }
        );
    }

    const { data, error } = await supabase
        .from("messages")
        .insert({ content: body.content.trim() })
        .select()
        .single();

    if (error) {
        return NextResponse.json(
            { error: console.log(error.message) },
            { status: 500 }
        );
    }

    return NextResponse.json(data, { status: 201 });
}