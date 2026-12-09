// DISCIPLINE classroom client. Load supabase.js before this file.
window.disciplineListConversations = async function () {
  const db = window.disciplineSupabase;
  if (!db) throw new Error("Supabase has not been initialized.");

  const { data, error } = await db
    .from("chat_sessions")
    .select("id, title, created_at, updated_at")
    .order("updated_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
};

window.disciplineCreateConversation = async function (title = "New conversation") {
  const db = window.disciplineSupabase;
  if (!db) throw new Error("Supabase has not been initialized.");

  const { data: { user }, error: userError } = await db.auth.getUser();
  if (userError || !user) throw new Error("Please sign in before starting a conversation.");

  const { data, error } = await db
    .from("chat_sessions")
    .insert({
      student_id: user.id,
      title: String(title).trim().slice(0, 80) || "New conversation"
    })
    .select("id, title, created_at, updated_at")
    .single();

  if (error) throw new Error(error.message);
  return data;
};

window.disciplineLoadConversation = async function (sessionId) {
  const db = window.disciplineSupabase;
  if (!db) throw new Error("Supabase has not been initialized.");

  const { data, error } = await db
    .from("chat_messages")
    .select("id, session_id, sender_role, message, created_at")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data || [];
};

window.disciplineAskTeacher = async function ({
  message,
  lessonContext = {},
  history = [],
  sessionId
}) {
  const db = window.disciplineSupabase;
  if (!db) throw new Error("Supabase has not been initialized.");
  if (!sessionId) throw new Error("Start or select a conversation first.");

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
    body: JSON.stringify({ message, lessonContext, sessionId })
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "The AI teacher could not respond.");
  }

  return result.reply;
};
