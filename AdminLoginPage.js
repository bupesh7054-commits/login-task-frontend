document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("loginForm");
    const loginBtn = document.querySelector(".login-btn");
    const changePwdBtn = document.getElementById("changePassword");

    if (!form) {
        console.error("❌ loginForm not found");
        return;
    }

    /* ===============================
       ADMIN CREDENTIAL STORAGE
       =============================== */

    const ADMIN_USERNAME = "admin";
    const DEFAULT_PASSWORD = "izone";

    if (!localStorage.getItem("adminPassword")) {
        localStorage.setItem("adminPassword", DEFAULT_PASSWORD);
    }

    /* ===============================
       LOGIN LOGIC (SAME FLOW)
       =============================== */

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const usernameInput = document.getElementById("username");
        const passwordInput = document.getElementById("password");

        if (!usernameInput || !passwordInput) {
            console.error("❌ Username or Password input missing");
            return;
        }

        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        const CURRENT_PASSWORD = localStorage.getItem("adminPassword");

        // 🔄 BUTTON LOADING
        if (loginBtn) {
            loginBtn.classList.add("loading");
            loginBtn.disabled = true;
        }

        setTimeout(() => {

            if (username === ADMIN_USERNAME && password === CURRENT_PASSWORD) {

                localStorage.setItem("role", "admin");
                localStorage.setItem("currentUser", JSON.stringify({
                    name: "Admin",
                    email: "admin@izone.com",
                    role: "admin",
                    time: new Date().toLocaleString()
                }));

                Swal.fire({
                    icon: "success",
                    title: "Admin Login Successful",
                    text: "Welcome Back, Admin 👋",
                    showConfirmButton: false,
                    timer: 1800,
                    backdrop: "rgba(0,0,0,0.6)",
                    customClass: { popup: "small-swal" },
                    showClass: { popup: "animate__animated animate__zoomIn" },
                    hideClass: { popup: "animate__animated animate__zoomOut" }
                }).then(() => {
                    window.location.href = "AdminDashBoard.html";
                });

            } else {

                Swal.fire({
                    icon: "error",
                    title: "Login Failed",
                    text: "Invalid Admin Credentials",
                    confirmButtonColor: "#e74c3c",
                    customClass: { popup: "small-swal" }
                });

                if (loginBtn) {
                    loginBtn.classList.remove("loading");
                    loginBtn.disabled = false;
                }
            }

        }, 1000);
    });

    /* ===============================
       CHANGE / RESET PASSWORD
       =============================== */

    if (changePwdBtn) {
        changePwdBtn.addEventListener("click", function (e) {
            e.preventDefault();

            Swal.fire({
                title: "Change Admin Password",
                html: `
                    <input type="password" id="oldPwd" class="swal2-input" placeholder="Current Password">
                    <input type="password" id="newPwd" class="swal2-input" placeholder="New Password">
                    <input type="password" id="confirmPwd" class="swal2-input" placeholder="Confirm New Password">
                `,
                confirmButtonText: "Update Password",
                showCancelButton: true,
                preConfirm: () => {

                    const oldPwd = document.getElementById("oldPwd").value.trim();
                    const newPwd = document.getElementById("newPwd").value.trim();
                    const confirmPwd = document.getElementById("confirmPwd").value.trim();

                    const currentPwd = localStorage.getItem("adminPassword");

                    if (!oldPwd || !newPwd || !confirmPwd) {
                        Swal.showValidationMessage("All fields are required");
                        return false;
                    }

                    if (oldPwd !== currentPwd) {
                        Swal.showValidationMessage("Current password is incorrect");
                        return false;
                    }

                    if (newPwd.length < 4) {
                        Swal.showValidationMessage("Password must be at least 4 characters");
                        return false;
                    }

                    if (newPwd !== confirmPwd) {
                        Swal.showValidationMessage("Passwords do not match");
                        return false;
                    }

                    return newPwd;
                }
            }).then(result => {
                if (result.isConfirmed) {
                    localStorage.setItem("adminPassword", result.value);

                    Swal.fire({
                        icon: "success",
                        title: "Password Updated",
                        text: "Admin password changed successfully",
                        timer: 1600,
                        showConfirmButton: false
                    });
                }
            });
        });
    }

});
