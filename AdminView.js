document.addEventListener("DOMContentLoaded", () => {

    /* ================= THEME ================= */
    const themeBtn = document.getElementById("themeToggle");

    if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark");
        themeBtn.innerText = "☀ Light";
    }

    themeBtn.onclick = () => {
        document.body.classList.toggle("dark");
        const isDark = document.body.classList.contains("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        themeBtn.innerText = isDark ? "☀ Light" : "🌙 Dark";
    };

    /* ================= READ ONLY STORAGE ================= */
    const getEmployees = () =>
        JSON.parse(localStorage.getItem("employeesData")) || [];

    const getAttendance = () =>
        JSON.parse(localStorage.getItem("attendanceData")) || [];

    const tbody = document.querySelector("tbody");

    /* ================= VIEW EMPLOYEES ================= */
    document.getElementById("viewEmployees").onclick = () => {
        const employees = getEmployees();

        if (!employees.length) {
            Swal.fire("No Data", "No employees found", "info");
            return;
        }

        const rows = employees.map(e => `
            <tr>
                <td>${e.empId}</td>
                <td>${e.name}</td>
                <td>${e.email}</td>
                <td>${e.department || "-"}</td>
                <td>${e.role || "-"}</td>
            </tr>
        `).join("");

        Swal.fire({
            title: "Employees List (Read Only)",
            width: 900,
            html: `
                <table style="width:100%;border-collapse:collapse;text-align:center">
                    <thead>
                        <tr>
                            <th>Emp ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Department</th>
                            <th>Role</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            `
        });
    };

    /* ================= ATTENDANCE TABLE ================= */
    function renderAttendance() {
        const attendance = getAttendance();
        tbody.innerHTML = "";

        if (!attendance.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="11" style="text-align:center;">
                        No Attendance Records
                    </td>
                </tr>`;
            updateStats();
            return;
        }

        attendance.forEach(a => {
            tbody.innerHTML += `
                <tr>
                    <td>${a.empId || "-"}</td>
                    <td>${a.name}</td>
                    <td>${a.email}</td>
                    <td>${a.task || "-"}</td>
                    <td>${a.status}</td>
                    <td>${a.date || "-"}</td>
                    <td>${a.dueDate || "-"}</td>
                    <td>${a.checkIn || "-"}</td>
                    <td>${a.checkOut || "-"}</td>
                    <td>${a.hours || "-"}</td>
                    <td>
                        <button class="action-btn"
                            onclick="viewHistory('${a.email}')">
                            History
                        </button>
                    </td>
                </tr>
            `;
        });

        updateStats();
    }

    /* ================= STATS ================= */
    function updateStats() {
        const attendance = getAttendance();
        const present = attendance.filter(a => a.status === "Present").length;

        document.getElementById("totalEmployees").innerText = attendance.length;
        document.getElementById("presentToday").innerText = present;
        document.getElementById("absentToday").innerText =
            attendance.length - present;
        document.getElementById("avgAttendance").innerText =
            attendance.length
                ? Math.round((present / attendance.length) * 100) + "%"
                : "0%";
    }

    renderAttendance();

    /* ================= HISTORY (READ ONLY) ================= */
    window.viewHistory = email => {
        const attendance = getAttendance().filter(a => a.email === email);

        if (!attendance.length) {
            Swal.fire("No History", "No attendance records found", "info");
            return;
        }

        const rows = attendance.map(h => `
            <tr>
                <td>${h.date || "-"}</td>
                <td>${h.task || "-"}</td>
                <td>${h.status}</td>
                <td>${h.checkIn || "-"}</td>
                <td>${h.checkOut || "-"}</td>
                <td>${h.hours || "-"}</td>
                <td>${h.dueDate || "-"}</td>
            </tr>
        `).join("");

        Swal.fire({
            title: "Attendance History (View Only)",
            width: 1000,
            html: `
                <table style="width:100%;border-collapse:collapse;text-align:center">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Task</th>
                            <th>Status</th>
                            <th>Check In</th>
                            <th>Check Out</th>
                            <th>Hours</th>
                            <th>Due Date</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            `
        });
    };

});
