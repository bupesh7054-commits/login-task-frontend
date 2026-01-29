let conversation = [];

/* Update status */
function setStatus(state) {
    const s = document.getElementById("status");
    s.className = "status " + state;
    s.innerText = state.charAt(0).toUpperCase() + state.slice(1);
}

/* Send admin reply */
function sendReply() {
    Swal.fire({
        title: "Admin Reply",
        input: "textarea",
        inputPlaceholder: "Type your reply...",
        showCancelButton: true,
        confirmButtonText: "Send Reply",
        confirmButtonColor: "#2563eb",
        preConfirm: (msg) => {
            if (!msg) Swal.showValidationMessage("Reply cannot be empty");
            return msg;
        }
    }).then(res => {
        if (res.isConfirmed) {
            conversation.push({
                sender: "Admin",
                message: res.value,
                time: new Date().toLocaleString()
            });

            setStatus("replied");

            Swal.fire({
                icon: "success",
                title: "Reply Sent",
                confirmButtonColor: "#22c55e"
            });
        }
    });
}

/* View conversation */
function viewConversation() {
    if (conversation.length === 0) {
        Swal.fire({
            icon: "info",
            title: "No Replies Yet"
        });
        return;
    }

    let html = `<div style="text-align:left">`;

    conversation.forEach(c => {
        html += `
            <p><strong>${c.sender}:</strong></p>
            <p>${c.message}</p>
            <small>${c.time}</small>
            <hr>
        `;
    });

    html += `</div>`;

    Swal.fire({
        title: "Conversation",
        html: html,
        width: 550
    });
}

/* Close ticket */
function closeTicket() {
    setStatus("closed");

    Swal.fire({
        icon: "success",
        title: "Ticket Closed",
        text: "This support ticket has been closed."
    });
}
