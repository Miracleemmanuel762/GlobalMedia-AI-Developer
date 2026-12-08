// Frontend helper for the DISCIPLINE AI Teaching Engine.
// Requires js/supabase.js to load first.
window.disciplineAskTeacher = async function ({
  message,
  lessonContext = {},
  history = []
}) {
  const db = window.disciplineSupabase;
  if (!db) throw new Error("Supabase has not been initialized.");

  const { data: { session }, error: sessionError } = await db.auth.getSession();
  if (sessionError || !session?.access_token) {
    throw new Error("Please sign in before asking the AI teacher.");
  }

  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${session.access_token}`
    },
    body: JSON.stringify({ message, lessonContext, history })
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "The AI teacher could not respond.");
  }

  return result.reply;
};
