document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("loginform");

    if (!form) {
        console.error("❌ loginform not found");
        return;
    }

    form.addEventListener("submit", e => {
        e.preventDefault();

        const nameInput = document.getElementById("usename");
        const emailInput = document.getElementById("mail-id");
        const passwordInput = document.getElementById("password");
        const taskInput = document.getElementById("task");
        const roleInput = document.getElementById("role");

        if (!nameInput || !emailInput || !passwordInput || !taskInput || !roleInput) {
            Swal.fire("Error", "Form fields missing", "error");
            return;
        }

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim(); // user created
        const task = taskInput.value.trim();
        const role = roleInput.value.trim();

        if (!name || !email || !password || !task || !role) {
            Swal.fire("Missing Fields", "Fill all fields", "warning");
            return;
        }

        /* ================= ADMIN CREATED USERS ================= */
        const employees = JSON.parse(localStorage.getItem("employeesData")) || [];

        const user = employees.find(
            emp => emp.name === name && emp.email === email
        );

        if (!user) {
            Swal.fire("Access Denied 🚫", "Contact Admin", "error");
            return;
        }

        /* ================= ATTENDANCE ================= */
        const today = new Date().toLocaleDateString();
        let attendance = JSON.parse(localStorage.getItem("attendanceData")) || [];

        // ❌ prevent duplicate login same day
        attendance = attendance.filter(
            a => !(a.email === email && a.date === today)
        );

        attendance.push({
            empId: user.empId,
            name,
            email,
            role,
            task,
            status: "Present",
            checkIn: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            }),
            checkOut: "-",
            hours: "-",
            date: today
        });

        localStorage.setItem("attendanceData", JSON.stringify(attendance));

        /* ================= SESSION ================= */
        localStorage.setItem(
            "currentUser",
            JSON.stringify({ name, email, role })
        );
        localStorage.setItem("role", "user");

        Swal.fire({
            icon: "success",
            title: "Login Successful",
            timer: 1200,
            showConfirmButton: false
        }).then(() => {
            window.location.href = "UserDashBoard.html";
        });
    });
});
