import { google } from 'googleapis';
import { getOAuth2Client } from './client';

export const getAuthUrl = () => {
    const oauth2Client = getOAuth2Client();
    return oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: [
            'https://www.googleapis.com/auth/gmail.readonly',
            'https://www.googleapis.com/auth/gmail.send',
            'https://www.googleapis.com/auth/gmail.modify'
        ],
        prompt: 'consent'
    });
};

export const handleOAuthCallback = async (code: string) => {
    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
};

export class GmailService {
    private auth: any;
    private gmail: any;

    constructor(accessToken: string, refreshToken?: string) {
        this.auth = getOAuth2Client();
        this.auth.setCredentials({
            access_token: accessToken,
            refresh_token: refreshToken
        });
        this.gmail = google.gmail({ version: 'v1', auth: this.auth });
    }

    async listThreads(params: { q?: string, maxResults?: number, pageToken?: string } = {}) {
        const res = await this.gmail.users.threads.list({
            userId: 'me',
            q: params.q || 'in:inbox',
            maxResults: params.maxResults || 20,
            pageToken: params.pageToken
        });
        return res.data;
    }

    async getThread(threadId: string) {
        const res = await this.gmail.users.threads.get({
            userId: 'me',
            id: threadId,
            format: 'full'
        });
        return this.normalizeThread(res.data);
    }

    async getMessage(messageId: string) {
        const res = await this.gmail.users.messages.get({
            userId: 'me',
            id: messageId,
            format: 'full'
        });
        return this.normalizeMessage(res.data);
    }

    async sendEmail(params: { to: string[], subject: string, body: string, threadId?: string, inReplyToMessageId?: string }) {
        const { to, subject, body, threadId } = params;

        const messageParts = [
            `To: ${to.join(', ')}`,
            `Subject: ${subject}`,
            'Content-Type: text/html; charset=utf-8',
            'MIME-Version: 1.0',
            '',
            body
        ];

        const message = messageParts.join('\n');

        const encodedMessage = Buffer.from(message)
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

        const res = await this.gmail.users.messages.send({
            userId: 'me',
            requestBody: {
                raw: encodedMessage,
                threadId
            }
        });
        return res.data;
    }

    async modifyMessage(messageId: string, addLabelIds: string[] = [], removeLabelIds: string[] = []) {
        const res = await this.gmail.users.messages.modify({
            userId: 'me',
            id: messageId,
            requestBody: {
                addLabelIds,
                removeLabelIds
            }
        });
        return res.data;
    }

    async modifyThread(threadId: string, addLabelIds: string[] = [], removeLabelIds: string[] = []) {
        const res = await this.gmail.users.threads.modify({
            userId: 'me',
            id: threadId,
            requestBody: {
                addLabelIds,
                removeLabelIds
            }
        });
        return res.data;
    }


    // Helpers
    private normalizeThread(thread: any) {
        // Implementation to convert Gmail thread to app model
        return {
            id: thread.id,
            messages: thread.messages?.map((m: any) => this.normalizeMessage(m)) || []
        };
    }

    private normalizeMessage(message: any) {
        const headers = message.payload.headers;
        const getHeader = (name: string) => headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value;

        return {
            id: message.id,
            threadId: message.threadId,
            labelIds: message.labelIds,
            snippet: message.snippet,
            historyId: message.historyId,
            date: new Date(parseInt(message.internalDate)),
            subject: getHeader('Subject'),
            from: getHeader('From'),
            to: getHeader('To'),
            body: this.getBody(message.payload),
        };
    }

    private getBody(payload: any): string {
        let encoded = '';
        if (payload.body?.data) {
            encoded = payload.body.data;
        } else if (payload.parts) {
            for (const part of payload.parts) {
                if (part.mimeType === 'text/plain') {
                    if (part.body?.data) {
                        encoded = part.body.data;
                        break;  // Found plain text, prefer it
                    }
                }
                if (part.mimeType === 'text/html') {
                    if (part.body?.data) {
                        encoded = part.body.data;
                        // Don't break, prefer plain text if found later? Actually user said prefer text/plain.
                    }
                }
                // Recursive check for nested parts (multipart/alternative inside multipart/related)
                if (part.parts) {
                    const deepBody = this.getBody(part);
                    if (deepBody) return deepBody;
                }
            }
        }

        if (encoded) {
            const buff = Buffer.from(encoded.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
            return buff.toString('utf-8');
        }
        return '';
    }

}
