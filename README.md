# NoteBook 📝

A modern, interactive NoteBook web application with Telegram Mini App integration.

## Features
- **Dashboard**: Organize notes, links, files, and numbers.
- **Add Items**: Smart detection of links and content.
- **Theme**: Premium Dark/Light mode support.
- **Backend**: Telegram Bot integration for reminders.
- **Supabase**: Auth, Database and Realtime.

## Setup Instructions

### 1. Database Setup (Supabase)
1. Create a new Supabase project.
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Run the content of `supabase_schema.sql` located in the project root.

### 2. Frontend Setup
1. Navigate to `frontend`.
2. Create `.env` (already done if you followed instructions):
   ```
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```
3. Install dependencies: `npm install`
4. Run locally: `npm run dev`

### 3. Backend Setup (Telegram Bot)
1. Navigate to `backend`.
2. Create `.env` based on `.env.example`.
   - Get `TELEGRAM_BOT_TOKEN` from @BotFather.
   - Get `SUPABASE_SERVICE_KEY` from Supabase Project Settings > API.
3. Install dependencies: `npm install`
4. Run server: `node server.js`

## Deployment
- **Frontend**: Deploy `frontend` to Vercel/Netlify.
- **Backend**: Deploy `backend` to a Node.js hosting (Render/Railway/Heroku).
- **Telegram**: Set the WebApp URL in BotFather to your deployed frontend URL.
