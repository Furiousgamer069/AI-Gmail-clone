import { NextResponse } from 'next/server';
import { summarizeEmail } from '@/lib/embeddings';

export async function POST(req: Request) {
    try {
        const { buffer } = await req.json();
        // In reality, you'd fetch the email body from DB using ID
        // For this demo, we accept text directly

        if (!buffer) return NextResponse.json({ error: 'No content provided' }, { status: 400 });

        const summary = await summarizeEmail(buffer);
        return NextResponse.json(summary);

    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
