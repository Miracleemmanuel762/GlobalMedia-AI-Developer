const dashboardDb = window.disciplineSupabase;

async function loadStudentDashboard() {
  const message = document.getElementById("dashboard-message");
  const nameElement = document.getElementById("student-name");
  const emailElement = document.getElementById("student-email");
  const roleElement = document.getElementById("student-role");

  if (!dashboardDb) {
    if (message) message.textContent = "Database connection unavailable. Please check the Supabase scripts.";
    return;
  }

  const { data: sessionData, error: sessionError } = await dashboardDb.auth.getSession();

  if (sessionError || !sessionData.session) {
    window.location.href = "login.html";
    return;
  }

  const user = sessionData.session.user;
  if (emailElement) emailElement.textContent = user.email || "";

  const { data: profile, error: profileError } = await dashboardDb
    .from("profiles")
    .select("full_name, username, user_role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    if (nameElement) nameElement.textContent = "Profile unavailable";
    if (message) message.textContent = "Your account is signed in, but we couldn't load the profile: " + profileError.message;
    return;
  }

  if (!profile) {
    if (nameElement) nameElement.textContent = "Student";
    if (roleElement) roleElement.textContent = "Student";
    if (message) message.textContent = "Your account is signed in, but no profile record was found. Please contact the administrator.";
    return;
  }

  if (nameElement) nameElement.textContent = profile.full_name || profile.username || "Student";
  if (roleElement) roleElement.textContent = profile.user_role || "student";
  if (message) message.textContent = "Your profile loaded successfully. Welcome to DISCIPLINE!";
}

document.addEventListener("DOMContentLoaded", loadStudentDashboard);
