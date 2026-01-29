document.addEventListener("DOMContentLoaded", () => {

    /* ================= THEME ================= */
    const themeBtn = document.getElementById("themeToggle");

    if (themeBtn) {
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
    }

    /* ================= STORAGE ================= */
    const getEmployees = () =>
        JSON.parse(localStorage.getItem("employeesData")) || [];

    const saveEmployees = data =>
        localStorage.setItem("employeesData", JSON.stringify(data));

    const getAttendance = () =>
        JSON.parse(localStorage.getItem("attendanceData")) || [];

    const saveAttendance = data =>
        localStorage.setItem("attendanceData", JSON.stringify(data));

    const tbody = document.querySelector("tbody");

    /* ================= HELPERS ================= */
    const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

    /* ================= ADD EMPLOYEE ================= */
    const addBtn = document.getElementById("addEmployee");
    if (addBtn) {
        addBtn.onclick = () => {
            Swal.fire({
                title: "Add Employee",
                html: `
                    <input id="emp-id" class="swal2-input" placeholder="Employee ID">
                    <input id="emp-name" class="swal2-input" placeholder="Name">
                    <input id="emp-email" class="swal2-input" placeholder="Email">
                    <input id="emp-dept" class="swal2-input" placeholder="Department">
                    <input id="emp-role" class="swal2-input" placeholder="Role">
                    <input id="emp-due" type="date" class="swal2-input">
                `,
                confirmButtonText: "Save",
                preConfirm: () => {
                    const v = id => document.getElementById(id).value.trim();

                    if (![v("emp-id"), v("emp-name"), v("emp-email"), v("emp-due")].every(Boolean)) {
                        Swal.showValidationMessage("Fill required fields");
                        return false;
                    }

                    return {
                        empId: v("emp-id"),
                        name: v("emp-name"),
                        email: v("emp-email"),
                        department: v("emp-dept"),
                        role: v("emp-role"),
                        dueDate: v("emp-due"),
                        createdAt: new Date().toISOString()
                    };
                }
            }).then(res => {
                if (!res.isConfirmed) return;

                const employees = getEmployees();
                if (employees.some(e => e.email === res.value.email)) {
                    Swal.fire("Error", "Employee already exists", "error");
                    return;
                }

                employees.push(res.value);
                saveEmployees(employees);
                Swal.fire("Success", "Employee added", "success");
                renderAttendance();
            });
        };
    }

    /* ================= VIEW EMPLOYEES (FIXED ✅) ================= */
    const viewBtn = document.getElementById("viewEmployees");
    if (viewBtn) {
        viewBtn.onclick = () => {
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
                    <td>${e.dueDate || "-"}</td>
                    <td>
                        <button onclick="deleteEmployee('${e.email}')"
                            style="padding:6px 14px;border:none;border-radius:20px;
                            background:#ef4444;color:white;cursor:pointer">
                            Delete
                        </button>
                    </td>
                </tr>
            `).join("");

            Swal.fire({
                title: "Employees List",
                width: 950,
                html: `
                    <table style="width:100%;border-collapse:collapse;text-align:center">
                        <thead>
                            <tr>
                                <th>Emp ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Role</th>
                                <th>Due Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                `
            });
        };
    }

    /* ================= DELETE EMPLOYEE ================= */
    window.deleteEmployee = email => {
        Swal.fire({
            title: "Delete Employee?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Delete"
        }).then(res => {
            if (!res.isConfirmed) return;

            saveEmployees(getEmployees().filter(e => e.email !== email));
            saveAttendance(getAttendance().filter(a => a.email !== email));

            Swal.fire("Deleted", "Employee & Attendance removed", "success");
            renderAttendance();
        });
    };

    /* ================= ATTENDANCE TABLE ================= */
function renderAttendance() {

    if (!tbody) return;

    const attendance = getAttendance();
    const employees = getEmployees();
    tbody.innerHTML = "";

    const latestRecords = {};
    attendance.forEach(record => {
        const key = `${record.email}_${record.date}`;
        latestRecords[key] = record;
    });

    const displayData = Object.values(latestRecords).filter(r => r.date === today);

    if (displayData.length === 0) {
        tbody.innerHTML =
            `<tr><td colspan="12" style="text-align:center;">
                No Attendance Records Today
             </td></tr>`;
        updateStats();
        return;
    }

    displayData.forEach(a => {

        const emp = employees.find(e => e.email === a.email);

        const taskStatus = a.taskStatus || "In Progress";

        const statusClass =
            taskStatus === "Completed"
                ? "badge-completed"
                : "badge-progress";

        tbody.innerHTML += `
            <tr>
                <td>${emp?.empId || "-"}</td>
                <td>${emp?.name || "-"}</td>
                <td>${a.task || "-"}</td>
                <td>${a.email}</td>

                <td>
                    <span class="badge ${statusClass}">
                        ${taskStatus}
                    </span>
                </td>

                <td>
                    <span class="badge">
                        ${a.loginType || "Unknown"}
                    </span>
                </td>

                <td>${a.checkIn || "-"}</td>
                <td>${a.checkOut || "-"}</td>
                <td>${a.hours || "-"}</td>
                <td>${a.date || "-"}</td>
                <td>${emp?.dueDate || "-"}</td>

                <td>
                    <button class="btn-history"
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
        const employees = getEmployees();
        const attendance = getAttendance();

        const todayAttendance = attendance.filter(a => a.date === today);
        const presentEmails = new Set(
            todayAttendance.filter(a => a.status === "Present").map(a => a.email)
        );
        const activeEmails = new Set(
    todayAttendance
        .filter(a => a.status === "In Progress" || a.status === "Completed")
        .map(a => a.email)
);

          const finalPresent = new Set([...presentEmails, ...activeEmails]);

        document.getElementById("presentToday").innerText = finalPresent.size;

        document.getElementById("totalEmployees").innerText = employees.length;
        document.getElementById("absentToday").innerText = Math.max(employees.length - presentEmails.size, 0);

        document.getElementById("avgAttendance").innerText =
            employees.length
                ? Math.round((presentEmails.size / employees.length) * 100) + "%"
                : "0%";
    }

    /* ================= HISTORY ================= */
    window.viewHistory = email => {
        const attendance = getAttendance().filter(a => a.email === email);
        const emp = getEmployees().find(e => e.email === email);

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
                <td>${emp?.dueDate || "-"}</td>
            </tr>
        `).join("");

        Swal.fire({
            title: `Attendance History - ${emp?.name || ""}`,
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

    renderAttendance();
});
