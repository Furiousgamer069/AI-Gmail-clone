import { NextResponse } from 'next/server';
import { getEmbeddings } from '@/lib/embeddings';
import { getVectorIndex } from '@/lib/pinecone';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    const { query } = await req.json();

    // 1. Embed Query
    const vector = await getEmbeddings(query);

    // 2. Search Pinecone
    const results = await getVectorIndex().query({
        vector,
        topK: 10,
        includeMetadata: true
    });

    // 3. Hydrate from DB
    const messageIds = results.matches.map(m => m.id);
    const messages = await prisma.message.findMany({
        where: { id: { in: messageIds } }
    });

    return NextResponse.json(messages);
}
