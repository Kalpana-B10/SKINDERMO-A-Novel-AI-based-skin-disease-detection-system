
const API_URL = "http://127.0.0.1:8000";

const loginView = document.getElementById("loginView");
const registerView = document.getElementById("registerView");
const authMessage = document.getElementById("authMessage");

document.getElementById("showRegister").addEventListener("click", (event) => {
    event.preventDefault();

    loginView.style.display = "none";
    registerView.style.display = "block";
    authMessage.textContent = "";
});

document.getElementById("showLogin").addEventListener("click", (event) => {
    event.preventDefault();

    registerView.style.display = "none";
    loginView.style.display = "block";
    authMessage.textContent = "";
});


// USER LOGIN
document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const button = document.getElementById("loginBtn");

    button.disabled = true;
    authMessage.textContent = "Logging in...";

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Login failed.");
        }

        sessionStorage.setItem("access_token", data.access_token);
        sessionStorage.setItem("user", JSON.stringify(data.user));

        authMessage.textContent = "Login successful! Redirecting...";

        window.location.href = "index.html";

    } catch (error) {
        authMessage.textContent = error.message;

    } finally {
        button.disabled = false;
    }
});


// USER REGISTRATION
document.getElementById("registerForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;

    const button = document.getElementById("registerBtn");

    button.disabled = true;
    authMessage.textContent = "Creating your account...";

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Registration failed.");
        }

        authMessage.textContent =
            "Registration successful! Please log in.";

        document.getElementById("registerForm").reset();

        registerView.style.display = "none";
        loginView.style.display = "block";

    } catch (error) {
        authMessage.textContent = error.message;

    } finally {
        button.disabled = false;
    }
});
document.getElementById("showRegister").addEventListener("click", function(event) {
    event.preventDefault();

    document.getElementById("loginView").style.display = "none";
    document.getElementById("registerView").style.display = "block";
});
