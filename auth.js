const db = window.disciplineSupabase;

function showMessage(message, type = "info") {
    const messageBox = document.getElementById("form-message");

    if (messageBox) {
        messageBox.textContent = message;
        messageBox.style.color =
            type === "error" ? "#ff5555" : "#3b9cff";
    }
}


// REGISTRATION
const registerForm = document.getElementById("register-form");

if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const fullName = document.getElementById("full-name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        showMessage("Creating your account...");

        const { data, error } = await db.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    full_name: fullName
                }
            }
        });

        if (error) {
            showMessage(error.message, "error");
            return;
        }

        if (data.session) {
            window.location.href = "dashboard.html";
        } else {
            showMessage(
                "Registration successful! Please check your email to confirm your account."
            );
        }
    });
}


// LOGIN
const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        showMessage("Signing in...");

        const { data, error } = await db.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            showMessage(error.message, "error");
            return;
        }

        window.location.href = "dashboard.html";
    });
}


// DASHBOARD PROTECTION
if (window.location.pathname.endsWith("dashboard.html")) {
    checkUserSession();
}

async function checkUserSession() {
    const { data, error } = await db.auth.getSession();

    if (error || !data.session) {
        window.location.href = "login.html";
    }
}


// LOGOUT
const logoutButton = document.getElementById("logout-button");

if (logoutButton) {
    logoutButton.addEventListener("click", async function () {
        await db.auth.signOut();
        window.location.href = "login.html";
    });
      }
