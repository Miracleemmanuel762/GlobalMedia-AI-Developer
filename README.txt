DISCIPLINE CLASSROOM FEATURE UPDATE

This update adds the classroom interaction and presentation features while keeping your existing API/backend and package.json unchanged.

FILES
- classroom.html: replace the existing classroom.html
- teacher-client.js: replace the existing teacher-client.js
- DISCIPLINE-message-interactions.sql: run once in Supabase SQL Editor

IMPORTANT ORDER
1. Open Supabase Dashboard -> SQL Editor.
2. Paste the complete contents of DISCIPLINE-message-interactions.sql and run it ONCE.
3. Replace classroom.html and teacher-client.js in the root of your DISCIPLINE project.
4. Do NOT replace api/chat.js, package.json, supabase.js, auth.js, or other files.
5. Upload/commit the two replaced files to GitHub and wait for Vercel deployment.

FEATURES
- Persistent multiple conversations (existing feature retained)
- Markdown: bold, italic, headings, lists, blockquotes, tables, links
- Syntax-highlighted fenced code blocks
- Copy button for code blocks
- Preview buttons for HTML, CSS and JavaScript code blocks
- Code preview runs in a sandboxed iframe
- Pin/unpin messages and a pinned-message list
- Emoji reactions on messages (👍 ❤️ 😂 🎉 🤔), saved to Supabase
- Responsive mobile sidebar

NOTES
- The SQL creates one additional table: chat_message_interactions, with student-owned row-level security.
- This update does not modify your Gemini API or environment variables.
- External CDN scripts are used for Markdown parsing, sanitization and syntax highlighting; internet access is needed for those libraries to load.
