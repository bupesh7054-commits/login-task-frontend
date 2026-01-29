/* ================= IP BASED LOGIN TYPE ================= */

function detectLoginTypeFromBackend(callback) {
  fetch("http://localhost:3000/check-ip", {
    method: "POST"
  })
    .then(res => res.json())
    .then(data => {
      console.log("LOGIN TYPE FROM SERVER:", data);
      callback(data.loginType || "Remote");
    })
    .catch(err => {
      console.error("IP CHECK ERROR:", err);
      callback("Remote");
    });
}



document.addEventListener("DOMContentLoaded", () => {

  const todayDate = new Date().toISOString().split("T")[0];

  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user) {
    window.location.href = "UserLogin.html";
    return;
  }

  const welcomeUser = document.getElementById("welcomeUser");
  const todayStatus = document.getElementById("todayStatus");
  const totalTasks = document.getElementById("totalTasks");
  const attendancePercent = document.getElementById("attendancePercent");
  const myTasks = document.getElementById("myTasks");
  const checkInBtn = document.getElementById("checkInBtn");
  const checkOutBtn = document.getElementById("checkOutBtn");

  welcomeUser.innerText = `Welcome, ${user.name} 👋`;

  let data = JSON.parse(localStorage.getItem("attendanceData")) || [];
  let me = data.find(d => d.email === user.email);

  if (!me) {
    me = {
      email: user.email,
      name: user.name,
      task: "No Task",
      status: "Absent",
      taskStatus: "In Progress",
      checkIn: "--",
      checkOut: "--",
      hours: "--",
      date: todayDate,
      loginType: "-"
    };
    data.push(me);
  }

  if (me.date !== todayDate) {
    me.date = todayDate;
    me.checkIn = "--";
    me.checkOut = "--";
    me.hours = "--";
    me.status = "Absent";
    me.loginType = "-";
  }

  /* ================= TASK STATUS ================= */

  myTasks.innerHTML = `
    <tr>
      <td>${me.task}</td>
      <td id="statusCell"></td>
      <td>${me.checkIn}</td>
      <td>${me.checkOut}</td>
    </tr>
  `;

  const updateStatusUI = () => {
    const statusCell = document.getElementById("statusCell");
    const statusClass =
      me.taskStatus === "Completed"
        ? "badge-completed"
        : "badge-progress";

    statusCell.innerHTML = `
      <button id="toggleStatusBtn"
        class="badge ${statusClass}"
        style="border:none; cursor:pointer;">
        ${me.taskStatus}
      </button>
    `;

    document.getElementById("toggleStatusBtn").onclick = () => {
      me.taskStatus =
        me.taskStatus === "Completed"
          ? "In Progress"
          : "Completed";
      save(`Task marked as ${me.taskStatus}`);
    };
  };

  updateStatusUI();

  /* ================= CHECK IN ================= */

  checkInBtn.onclick = () => {
    if (me.checkIn !== "--") {
      Swal.fire("Already Checked In", "", "info");
      return;
    }

    detectLoginTypeFromBackend(loginType => {
      const now = new Date();
      const time = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });

      me.checkIn = time;
      me.status = "Present";
      me.loginType = loginType;

      save(`Checked In (${loginType})`);
    });
  };

  /* ================= CHECK OUT ================= */

  checkOutBtn.onclick = () => {
    if (me.checkIn === "--") {
      Swal.fire("Check In First", "", "warning");
      return;
    }

    if (me.checkOut !== "--") {
      Swal.fire("Already Checked Out", "", "info");
      return;
    }

    const now = new Date();
    const time = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });

    const start = new Date(`${todayDate} ${me.checkIn}`);
    const diffHours = (now - start) / 36e5;

    me.checkOut = time;
    me.hours = diffHours.toFixed(1) + "h";

    save("Checked Out ⏰");
  };

  todayStatus.innerText = me.status;
  totalTasks.innerText = "1";
  attendancePercent.innerText =
    me.status === "Present" ? "100%" : "0%";

  function save(msg) {
    localStorage.setItem("attendanceData", JSON.stringify(data));
    Swal.fire({
      icon: "success",
      title: msg,
      timer: 1200,
      showConfirmButton: false
    }).then(() => location.reload());
  }
});
