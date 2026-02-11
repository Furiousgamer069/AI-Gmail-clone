import { Pinecone } from '@pinecone-database/pinecone';

// This is a server-side only utility
const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY || '',
    environment: process.env.PINECONE_ENVIRONMENT || 'gcp-starter'
});

export const getVectorIndex = () => {
    return pinecone.Index(process.env.PINECONE_INDEX_NAME || 'gmail-ai');
};
