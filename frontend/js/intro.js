window.CLERK_READY
    .then((Clerk) => {
        if (!Clerk.user) {
            alert("Please login first.");
            window.location.href = "login.html";
        }
    })
    .catch(() => {
        window.location.href = "login.html";
    });

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        if (confirm("Are you sure you want to logout?")) {
            localStorage.removeItem("token");
            window.location.href = "login.html";
        }
    });
}
