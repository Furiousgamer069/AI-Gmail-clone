import { NextResponse } from 'next/server';
import { GmailService } from '@/lib/gmail/api';
import { prisma } from '@/lib/prisma';
import { getEmbeddings } from '@/lib/embeddings';
import { getVectorIndex } from '@/lib/pinecone';

export async function POST(req: Request) {
    const { accountId } = await req.json();

    const account = await prisma.account.findUnique({
        where: { id: accountId }
    });

    if (!account) {
        return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const gmail = new GmailService(account.accessToken, account.refreshToken!);

    try {
        const syncResponse = await gmail.listThreads({ maxResults: 10 });

        let count = 0;
        for (const threadMeta of syncResponse.threads || []) {
            const thread = await gmail.getThread(threadMeta.id!);

            // Save Thread
            const dbThread = await prisma.thread.upsert({
                where: {
                    userId_providerThreadId: {
                        userId: account.userId,
                        providerThreadId: thread.id
                    }
                },
                update: {
                    snippet: thread.messages[0]?.snippet,
                    lastMessageAt: thread.messages[thread.messages.length - 1]?.date,
                    isRead: !thread.messages.some((m: any) => m.labelIds?.includes('UNREAD'))
                },
                create: {
                    userId: account.userId,
                    providerThreadId: thread.id,
                    snippet: thread.messages[0]?.snippet,
                    lastMessageAt: thread.messages[thread.messages.length - 1]?.date,
                    folder: 'inbox',
                    isRead: !thread.messages.some((m: any) => m.labelIds?.includes('UNREAD'))
                }
            });

            // Save Messages
            for (const msg of thread.messages) {
                const existingMsg = await prisma.message.findUnique({
                    where: {
                        userId_providerMessageId: {
                            userId: account.userId,
                            providerMessageId: msg.id
                        }
                    }
                });

                if (!existingMsg) {
                    const savedMsg = await prisma.message.create({
                        data: {
                            userId: account.userId,
                            threadId: dbThread.id,
                            providerMessageId: msg.id,
                            fromEmail: msg.from || '', // simple extraction
                            fromName: msg.from || '',
                            subject: msg.subject,
                            bodyText: msg.body,
                            snippet: msg.snippet,
                            date: msg.date,
                            to: [msg.to || '']
                        }
                    });

                    // Generate Embedding
                    if (savedMsg.bodyText || savedMsg.subject) {
                        try {
                            const textToEmbed = `${savedMsg.subject || ''} ${savedMsg.bodyText || ''}`.slice(0, 8000);
                            const vector = await getEmbeddings(textToEmbed);
                            if (vector) {
                                await getVectorIndex().upsert([{
                                    id: savedMsg.id,
                                    values: vector,
                                    metadata: {
                                        userId: account.userId,
                                        threadId: dbThread.id,
                                        subject: savedMsg.subject || '',
                                        from: savedMsg.fromEmail
                                    }
                                }]);
                                await prisma.message.update({
                                    where: { id: savedMsg.id },
                                    data: { hasEmbeddings: true }
                                });
                            }
                        } catch (e) {
                            console.error("Embedding failed", e);
                        }
                    }
                    count++;
                }
            }
        }

        return NextResponse.json({ success: true, count });
    } catch (error) {
        console.error("Sync failed", error);
        return NextResponse.json({ error: "Sync failed" }, { status: 500 });
    }
}

