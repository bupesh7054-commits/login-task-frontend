let adminReplies = [];

// DEMO ADMIN REPLY (for testing)
adminReplies.push({
    message: "Your attendance issue has been reviewed. Please try again tomorrow.",
    time: new Date().toLocaleString()
});

// Submit Query
document.getElementById("supportForm").addEventListener("submit", function(e) {
    e.preventDefault();

    updateStatus("pending");

    Swal.fire({
        icon: "success",
        title: "Query Submitted",
        text: "Admin will reply soon",
        confirmButtonColor: "#22c55e"
    });

    this.reset();
});

// View latest admin reply
function viewLatestReply() {
    if (adminReplies.length === 0) {
        Swal.fire({
            icon: "info",
            title: "No Reply Yet",
            text: "Admin has not replied yet."
        });
        return;
    }

    const lastReply = adminReplies[adminReplies.length - 1];

    Swal.fire({
        title: "Admin Reply",
        html: `
            <p><strong>Reply:</strong></p>
            <p>${lastReply.message}</p>
            <small>${lastReply.time}</small>
        `,
        confirmButtonColor: "#2563eb"
    });
}

// View full conversation
function viewConversation() {
    if (adminReplies.length === 0) {
        Swal.fire({
            icon: "info",
            title: "No Conversation Yet"
        });
        return;
    }

    let html = "";

    adminReplies.forEach(r => {
        html += `
            <p><strong>Admin:</strong> ${r.message}</p>
            <small>${r.time}</small>
            <hr>
        `;
    });

    Swal.fire({
        title: "Conversation",
        html: html,
        width: 500
    });
}

// Status update
function updateStatus(state) {
    const el = document.getElementById("queryStatus");
    if (!el) return;

    el.className = "status " + state;
    el.innerText = state.charAt(0).toUpperCase() + state.slice(1);
}
