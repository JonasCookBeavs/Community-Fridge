import { NextResponse } from "next/server";
import { generateWordBank } from "@/lib/generateWordBank";

export async function GET() {
    const words = generateWordBank();

    return NextResponse.json(words);
}