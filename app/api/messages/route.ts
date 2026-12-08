import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { NextResponse } from "next/server";

export async function GET() {
    const { data, error } = await supabaseAdmin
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

    // Validate message content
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

    const content: string = body.content.trim();
    const today = new Date().toISOString().split("T")[0];

    // Retrieve today's word bank
    const { data: wordBank, error: wordBankError } = await supabaseAdmin
        .from("word_bank")
        .select("words")
        .eq("active_date", today)
        .single();

    if (wordBankError || !wordBank) {
        console.error("Word bank error:", wordBankError);

        return NextResponse.json(
            { error: "Failed to retrieve active word bank" },
            { status: 500 }
        );
    }

    // Validate words against the word bank
    const allowedWords = new Set<string>(wordBank.words);
    const messageWords = content.split(/\s+/);

    const isValid = messageWords.every(
        word => allowedWords.has(word)
    );

    if (!isValid) {
        return NextResponse.json(
            { error: "Message contains invalid words" },
            { status: 400 }
        );
    }

    // Insert the validated message
    const { data, error } = await supabaseAdmin
        .from("messages")
        .insert({ content: messageWords.join(" ") })
        .select()
        .single();

    if (error) {
        console.error("Message insert error:", error);

        return NextResponse.json(
            { error: "Failed to create message" },
            { status: 500 }
        );
    }

    return NextResponse.json(data, { status: 201 });
}