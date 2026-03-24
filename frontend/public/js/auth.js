// ===== AUTH.JS — Login & Signup Handlers =====

const TOKEN_KEY = "formsathi_token";
const USER_KEY = "formsathi_user";

// Save session
function saveSession(session, user) {
    localStorage.setItem(TOKEN_KEY, session.access_token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// Get token
function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

// Get user
function getUser() {
    const u = localStorage.getItem(USER_KEY);
    return u ? JSON.parse(u) : null;
}

// Clear session
function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

// Check if logged in
function isLoggedIn() {
    return !!getToken();
}

// Show message
function showMessage(msg, type) {
    const el = document.getElementById("auth-message");
    if (!el) return;
    el.textContent = msg;
    el.className = "auth-message show " + type;
}

// ===== LOGIN FORM =====
const loginForm = document.getElementById("login-form");
if (loginForm) {
    // Redirect if already logged in
    if (isLoggedIn()) window.location.href = "/dashboard";

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = document.getElementById("login-btn");
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        btn.disabled = true;
        btn.textContent = "Logging in…";

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();

            if (!res.ok) throw new Error(data.error || "Login failed");

            saveSession(data.session, data.user);
            showMessage("Login successful! Redirecting…", "success");
            setTimeout(() => (window.location.href = "/dashboard"), 800);
        } catch (err) {
            showMessage(err.message, "error");
        } finally {
            btn.disabled = false;
            btn.textContent = "Login";
        }
    });
}

// ===== SIGNUP FORM =====
const signupForm = document.getElementById("signup-form");
if (signupForm) {
    // Redirect if already logged in
    if (isLoggedIn()) window.location.href = "/dashboard";

    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = document.getElementById("signup-btn");

        const payload = {
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
            full_name: document.getElementById("full_name").value,
            age: document.getElementById("age").value || null,
            gender: document.getElementById("gender").value || null,
            income: document.getElementById("income").value || null,
            category: document.getElementById("category").value || null,
            occupation: document.getElementById("occupation").value || null,
            state: document.getElementById("state").value || null,
        };

        btn.disabled = true;
        btn.textContent = "Creating Account…";

        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();

            if (!res.ok) {
                if (res.status === 429) {
                    throw new Error(data.error || "Email rate limit exceeded. Please wait and try again.");
                }
                throw new Error(data.error || "Signup failed");
            }

            if (data.needsConfirmation) {
                showMessage("Account created! Please check your email to confirm, then login.", "success");
            } else if (data.session) {
                saveSession(data.session, data.user);
                showMessage("Account created! Redirecting to dashboard…", "success");
                setTimeout(() => (window.location.href = "/dashboard"), 800);
            } else {
                showMessage("Account created! You can now login.", "success");
            }
        } catch (err) {
            showMessage(err.message, "error");
        } finally {
            btn.disabled = false;
            btn.textContent = "Create Account";
        }
    });
}
