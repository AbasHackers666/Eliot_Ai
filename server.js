const express = require("express");
const axios = require("axios");
const fs = require("fs");
const { API_KEY } = require("./config");

const app = express();

app.use(express.static("public"));
app.use(express.json());

const DB_FILE = "./db.json";

// خواندن DB
function loadDB() {
    try {
        return JSON.parse(fs.readFileSync(DB_FILE));
    } catch {
        return { users: [], logs: [], chats: {} };
    }
}

// ذخیره DB
function saveDB(db) {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

let db = loadDB();

/* =========================
   🔐 REGISTER + LIVE LOG
========================= */
app.post("/register", (req, res) => {

    const user = req.body;

    db.users.push(user);

    db.logs.push({
        type: "login",
        user,
        time: new Date().toISOString()
    });

    saveDB(db);

    console.log("\n🔥 NEW USER LOGIN");
    console.log("👤 Name:", user.name);
    console.log("👥 Family:", user.family);
    console.log("📱 Phone:", user.phone);
    console.log("🌐 IP:", user.ip || "unknown");
    console.log("⏰ Time:", new Date().toLocaleString());
    console.log("──────────────────────────\n");

    res.json({ ok: true });
});

/* =========================
   🤖 CHAT AI
========================= */
app.post("/chat", async (req, res) => {

    try {

        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "openai/gpt-oss-20b",
                messages: [
                    {
                        role: "system",
                        content: "تو Eliot AI هستی. کوتاه و دقیق جواب بده."
                    },
                    {
                        role: "user",
                        content: req.body.message
                    }
                ]
            },
            {
                headers: {
                    Authorization: `Bearer ${API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        res.json({
            reply: response.data.choices[0].message.content
        });

    } catch (err) {

        console.log("AI ERROR:", err.message);

        res.json({
            reply: "❌ خطا در اتصال به AI"
        });
    }
});

/* =========================
   🔐 ADMIN PANEL API
========================= */

app.get("/admin/users", (req, res) => {
    res.json(db.users);
});

app.get("/admin/logs", (req, res) => {
    res.json(db.logs);
});

/* =========================
   🚀 START SERVER
========================= */

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Eliot AI Server Running on port ${PORT}`);
});
