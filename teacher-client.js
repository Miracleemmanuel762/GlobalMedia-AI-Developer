// DISCIPLINE classroom client helpers. Load supabase.js before this file.
(function () {
  function dbOrThrow() {
    if (!window.disciplineSupabase) throw new Error("Supabase has not been initialized.");
    return window.disciplineSupabase;
  }

  async function currentUser() {
    const { data: { user }, error } = await dbOrThrow().auth.getUser();
    if (error || !user) throw new Error("Please sign in to continue.");
    return user;
  }

  window.disciplineListConversations = async function () {
    const { data, error } = await dbOrThrow().from("chat_sessions")
      .select("id,title,created_at,updated_at").order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
  };

  window.disciplineCreateConversation = async function (title = "New conversation") {
    const user = await currentUser();
    const { data, error } = await dbOrThrow().from("chat_sessions").insert({
      student_id: user.id,
      title: String(title).trim().slice(0, 80) || "New conversation"
    }).select("id,title,created_at,updated_at").single();
    if (error) throw new Error(error.message);
    return data;
  };

  window.disciplineLoadConversation = async function (sessionId) {
    const { data, error } = await dbOrThrow().from("chat_messages")
      .select("id,session_id,sender_role,message,created_at")
      .eq("session_id", sessionId).order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data || [];
  };

  window.disciplineGetMessageInteractions = async function (messageIds) {
    if (!messageIds.length) return [];
    const { data, error } = await dbOrThrow().from("chat_message_interactions")
      .select("message_id,pinned,reaction,student_id").in("message_id", messageIds);
    if (error) throw new Error(error.message);
    return data || [];
  };

  window.disciplineSaveMessageInteraction = async function (messageId, changes) {
    const user = await currentUser();
    const db = dbOrThrow();
    const { data: existing, error: readError } = await db.from("chat_message_interactions")
      .select("id,pinned,reaction").eq("message_id", messageId).eq("student_id", user.id).maybeSingle();
    if (readError) throw new Error(readError.message);
    const next = {
      student_id: user.id,
      message_id: messageId,
      pinned: changes.pinned !== undefined ? changes.pinned : !!existing?.pinned,
      reaction: changes.reaction !== undefined ? changes.reaction : (existing?.reaction || null)
    };
    if (!next.pinned && !next.reaction) {
      if (existing?.id) {
        const { error } = await db.from("chat_message_interactions").delete().eq("id", existing.id);
        if (error) throw new Error(error.message);
      }
      return next;
    }
    const { error } = await db.from("chat_message_interactions").upsert(next, { onConflict: "student_id,message_id" });
    if (error) throw new Error(error.message);
    return next;
  };

  window.disciplineListPinnedMessages = async function () {
    const user = await currentUser();
    const db = dbOrThrow();
    const { data: pins, error } = await db.from("chat_message_interactions")
      .select("message_id").eq("student_id", user.id).eq("pinned", true);
    if (error) throw new Error(error.message);
    const ids = (pins || []).map(item => item.message_id);
    if (!ids.length) return [];
    const { data, error: messageError } = await db.from("chat_messages")
      .select("id,session_id,sender_role,message,created_at").in("id", ids)
      .order("created_at", { ascending: false });
    if (messageError) throw new Error(messageError.message);
    return data || [];
  };

  window.disciplineAskTeacher = async function ({ message, lessonContext = {}, sessionId }) {
    const { data: { session }, error: sessionError } = await dbOrThrow().auth.getSession();
    if (sessionError || !session?.access_token) throw new Error("Please sign in before asking the AI teacher.");
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${session.access_token}` },
      body: JSON.stringify({ message, lessonContext, sessionId })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "The AI teacher could not respond.");
    return result.reply;
  };
})();
