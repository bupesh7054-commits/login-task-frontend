const express = require("express");
const cors = require("cors");

const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());
app.set("trust proxy", true); // important if behind a proxy

/* ================= OFFICE IPs ================= */
const OFFICE_IPS = [
  "42.104.130.97",    // real public office IP
  "127.0.0.1",        // localhost testing
  "192.168.43.150"    // your laptop local IP for testing
];

/* ================= HELPER: GET CLIENT IP ================= */
function getClientIP(req) {
  // Check x-forwarded-for header first (proxies)
  let ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || 
           req.socket.remoteAddress || 
           req.ip || 
           "";

  // Handle IPv6 mapped IPv4 (::ffff:192.168.1.5)
  if (ip.startsWith("::ffff:")) ip = ip.replace("::ffff:", "");

  // Convert IPv6 localhost (::1) to IPv4
  if (ip === "::1") ip = "127.0.0.1";

  return ip;
}

/* ================= IP CHECK ROUTE ================= */
app.post("/check-ip", (req, res) => {
  const userIP = getClientIP(req);

  const loginType = OFFICE_IPS.includes(userIP) ? "Office" : "Remote";

  console.log("USER IP:", userIP);
  console.log("LOGIN TYPE:", loginType);

  res.json({ loginType, ip: userIP });
});

/* ================= SERVER START ================= */
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
