
const token = sessionStorage.getItem("access_token");
const userData = sessionStorage.getItem("user");

// Protect the dashboard
if (!token || !userData) {
    window.location.replace("login.html");
} else {
    const user = JSON.parse(userData);

    document.getElementById("userName").textContent =
        "Welcome, " + user.name;
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", function () {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");

    window.location.replace("login.html");
});
