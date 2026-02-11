import OpenAI from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function getEmbeddings(text: string) {
    try {
        const response = await openai.embeddings.create({
            model: "text-embedding-ada-002",
            input: text.replace(/\n/g, ' ')
        });
        return response.data[0].embedding;
    } catch (error) {
        console.error("Error generating embeddings:", error);
        throw error;
    }
}

export async function summarizeEmail(content: string) {
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                {
                    role: "system",
                    content: `You are an AI assistant that summarizes emails into structured JSON.
          Return a JSON object with:
          - summary: an array of strings (bullet points)
          - actionItems: an array of strings
          - suggestedReply: a string
          `
                },
                {
                    role: "user",
                    content: `Summarize this email:\n\n${content}`
                }
            ],
            response_format: { type: "json_object" }
        });

        const output = JSON.parse(response.choices[0].message.content || "{}");
        return output;
    } catch (error) {
        console.error("Error summarizing:", error);
        return null;
    }
}
