import { NextResponse } from "next/server";
import { generateWordBank } from "@/lib/generateWordBank";
import { supabaseAdmin } from "@/lib/supabaseAdmin";


export async function GET() {
    const today = new Date().toISOString().split("T")[0];

    // Check if today's word bank already exists
    const { data: existingBank, error: fetchError } = await supabaseAdmin
        .from("word_bank")
        .select("words")
        .eq("active_date", today)
        .maybeSingle();

    if (fetchError) {
        console.error(fetchError);

        return NextResponse.json(
            {
                error: fetchError.message,
                code: fetchError.code,
                details: fetchError.details,
                hint: fetchError.hint
            },
            { status: 500 }
        );
    }

    // Return the existing word bank
    if (existingBank) {
        return NextResponse.json(existingBank.words);
    }

    // Generate a new word bank
    const words = generateWordBank();

    // Save the new word bank
    const { error: insertError } = await supabaseAdmin
        .from("word_bank")
        .upsert(
            {
                words: words,
                active_date: today
            },
            {
                onConflict: "active_date",
                ignoreDuplicates: true
            }
        );

    if (insertError) {
        console.error("Word bank insert error:", insertError);

        return NextResponse.json(
            { error: "Failed to create word bank" },
            { status: 500 }
        );
    }
    // Retrieve the saved word bank
    const { data: savedBank, error: savedError } = await supabaseAdmin
        .from("word_bank")
        .select("words")
        .eq("active_date", today)
        .single();

    if (savedError) {
        return NextResponse.json(
            { error: "Failed to retrieve saved word bank" },
            { status: 500 }
        );
    }

    return NextResponse.json(savedBank.words);
}