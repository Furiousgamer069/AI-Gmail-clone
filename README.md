# Gmail AI Clone

A production-ready AI email client built with **Next.js**, **Supabase**, **Prisma**, **Google Gmail API**, and **Pinecone**.

## 🚀 Features

- **Full Email Client**: Send, receive, and browse emails (Inbox, Sent, Drafts).
- **AI Summarization**: Automatically generates bullet-point summaries and action items for every thread.
- **Smart Categorization**: Sorts email into Primary, Social, Updates, etc.
- **Semantic Search**: Search your inbox by meaning (e.g. "invoice from last month") using Vector Embeddings.
- **AI Reply**: Generate professional or friendly replies with one click.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Shadcn/UI
- **Backend**: Next.js Server Actions & API Routes
- **Database**: PostgreSQL (via Supabase), Prisma ORM
- **Auth**: Supabase Auth
- **Email API**: Google Gmail API (Direct Integration)
- **Vector DB**: Pinecone
- **AI**: OpenAI (GPT-4, Embeddings)

## 📦 Setup & Installation

### 1. Prerequisites
You must have **Node.js 18+** installed.
[Download Node.js here](https://nodejs.org/)

### 2. Install Dependencies
Open your terminal in this folder and run:
```bash
npm install
```

### 3. Google Cloud Setup (OAuth2)
1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project.
3. Enable **Gmail API** in "APIs & Services" > "Library".
4. Go to "APIs & Services" > "Credentials".
5. Create **OAuth Client ID** -> **Web Application**.
6. Add **Authorized Redirect URI**:
   - `http://localhost:3000/api/gmail/callback`
   - (For production, add your Vercel URL + `/api/gmail/callback`)
7. Copy the **Client ID** and **Client Secret**.

### 4. Environment Variables
Rename `.env.example` to `.env` and fill in the values:

- **Supabase**: Create a new project at [supabase.com](https://supabase.com). Get the URL and Anon Key.
- **Database URL**: Get the connection string from Supabase (Transaction Pooler).
- **Direct URL**: Get the connection string from Supabase (Session Mode).
- **OpenAI**: Get your key from [platform.openai.com](https://platform.openai.com).
- **Pinecone**: Create an index named `gmail-ai` at [pinecone.io](https://pinecone.io). Dimension: 1536. Metric: Cosine.
- **Google**: Fill in `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI`.

### 5. Database Setup
Push the Prisma schema to your Supabase database:
```bash
npx prisma generate
npx prisma db push
```

### 6. Run Locally
Start the development server:
```bash
npm run dev
```
Visit `http://localhost:3000` to see the app.

## 🚢 Vercel Deployment

1.  Push this code to a GitHub repository.
2.  Import the project into Vercel.
3.  Add all the Environment Variables from your `.env` file to Vercel's settings.
4.  Deploy!

## 🧠 Logical Flow

1.  **Auth**: User connects Gmail via Google OAuth (`/api/gmail/auth`).
2.  **Sync**: Threads are fetched via Gmail API (`/api/gmail/sync` or manual sync), processed by OpenAI, and stored in Pinecone and Postgres.
3.  **Search**: When searching, the query is embedded and compared against Pinecone vectors.
4.  **Chat/Reply**: GPT-4 is used to generate text based on the email context.
