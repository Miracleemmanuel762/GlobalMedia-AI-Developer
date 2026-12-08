# DISCIPLINE — AI Teaching Engine connection (first stage)

## Files in this update
- `api/chat.js` — authenticated Vercel endpoint that calls Gemini from the server.
- `package.json` — adds the Supabase JavaScript dependency while keeping the existing project name and dev script.
- `js/teacher-client.js` — browser helper that sends the signed-in user's access token to the endpoint.
- `ai-test.html` — temporary page for testing the AI connection.

## Where to put the files
Copy the contents into your existing DISCIPLINE project, preserving the folders:
- Replace your existing `api/chat.js`.
- Replace your existing root `package.json`.
- Add `js/teacher-client.js` inside your existing `js` folder.
- Add `ai-test.html` in the project root.

Do not replace `js/supabase.js`, `js/auth.js`, `dashboard.html`, `login.html`, or `register.html`.

## Vercel environment variables
In your Vercel project, open Settings → Environment Variables and add:

1. `GEMINI_API_KEY` — your Gemini API key. Add it directly in Vercel; do not put it in HTML, JavaScript files, GitHub commits, or this chat.
2. `SUPABASE_URL` — `https://yblvhqhwhpclfdrqpwua.supabase.co`
3. `SUPABASE_ANON_KEY` — your Supabase publishable key (the same publishable key already used by your frontend).
4. `GEMINI_MODEL` — optional. The default in this function is `gemini-2.5-flash`. If that model is unavailable for your Gemini API project, set this variable to a model enabled for your account.

After adding variables, redeploy the Vercel project so the function receives them.

## Test
1. Deploy the updated project.
2. Sign in to DISCIPLINE.
3. Open `/ai-test.html` on the same deployed website.
4. Ask a basic Web Development question.

## Important scope of this first connection
This is the first authenticated AI connection test. The endpoint verifies the Supabase login before calling Gemini. It currently receives the lesson title/stage from the test page; it does not yet independently verify lesson unlock permissions, save chat history to the database, assess assignments, or update progress. Those features must be connected to Supabase rules and the classroom in later steps. Do not treat this test page as the finished student classroom.

The Gemini key stays on the server in Vercel environment variables. The browser only receives the AI response.
