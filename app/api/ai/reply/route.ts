import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
    const { context, tone } = await req.json();

    const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
            { role: "system", content: `You are a helpful email assistant. Generate a reply with a ${tone} tone.` },
            { role: "user", content: `Context email:\n${context}` }
        ]
    });

    return NextResponse.json({ reply: response.choices[0].message.content });
}
