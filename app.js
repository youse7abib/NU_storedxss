const express = require("express");
const bodyParser = require("body-parser");
const cookieSession = require("cookie-session");

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.urlencoded({ extended: true }));

app.use(cookieSession({
    name: 'session',
    keys: ['secure_corp_secret_key_2026'], 
    maxAge: 24 * 60 * 60 * 1000
}));

app.use((req, res, next) => {
    res.setHeader("X-XSS-Protection", "0");
    next();
});

const flag = process.env.FLAG || "HCSE*PhiloSci{you3inmy5pla6ce7}";

const commonStyle = `
<style>
    body { background: #0f172a; color: #f8fafc; font-family: sans-serif; margin: 0; padding: 0; display: flex; flex-direction: column; min-height: 100vh; }
    nav { background: #1e293b; padding: 15px 30px; display: flex; gap: 20px; }
    nav a { color: #38bdf8; text-decoration: none; font-weight: bold; }
    nav a:hover { color: #0ea5e9; }
    .content { flex: 1; display: flex; flex-direction: column; align-items: center; padding: 40px; }
    .container { background: #1e293b; padding: 30px; border-radius: 12px; box-shadow: 0px 4px 15px rgba(0,0,0,0.4); width: 500px; margin-bottom: 20px; }
    h1 { color: #38bdf8; margin-top: 0; font-size: 24px; text-align: center; }
    form { display: flex; flex-direction: column; gap: 12px; }
    input[type="text"], textarea { padding: 12px; border: none; border-radius: 8px; background: #334155; color: #fff; outline: none; font-size: 14px; font-family: sans-serif; }
    textarea { resize: vertical; height: 80px; }
    input[type="submit"] { background: #38bdf8; color: #0f172a; font-weight: bold; padding: 12px; border: none; border-radius: 8px; cursor: pointer; transition: background 0.2s; }
    input[type="submit"]:hover { background: #0ea5e9; }
    .comment-box { background: #1e293b; padding: 15px 20px; border-radius: 8px; width: 500px; box-shadow: 0px 2px 8px rgba(0,0,0,0.2); margin-top: 15px; border-right: 4px solid #10b981; }
    .comment-author { color: #38bdf8; font-weight: bold; font-size: 14px; margin-bottom: 5px; }
    .comment-text { color: #e2e8f0; font-size: 15px; margin: 0; word-break: break-all; }
</style>
`;

const navbar = `
<nav>
    <a href="/">Dashboard</a>
    <a href="/comments">Guestbook & Feedback</a>
</nav>
`;

app.get("/", (req, res) => {
    res.send(`<!DOCTYPE html><html><head><title>Secure Corp</title>${commonStyle}</head><body>${navbar}<div class="content"><div class="container"><h1>Secure Corp Employee Portal</h1><p style="text-align:center; color:#94a3b8;">Welcome back! Use the Guestbook tab to leave your feedback for the IT Admin review.</p></div></div></body></html>`);
});

app.get("/api/v1/internal/admin-cookie-jar", (req, res) => {
    if (req.headers['x-requested-by'] === 'stored-xss-hook') {
        res.json({ secret_cookie: "admin_session=" + flag });
    } else {
        res.status(403).json({ error: "Access Denied" });
    }
});

app.get("/comments", (req, res) => {
    if (!req.session.userComments) {
        req.session.userComments = [
            { name: "Ahmed", text: "Ui is good and responsive" },
            { name: "Sarah", text: "The support team is very helpful" }
        ];
    }

    let commentsHTML = "";
    req.session.userComments.forEach(c => {
        commentsHTML += `
        <div class="comment-box">
            <div class="comment-author">👤 ${c.name}:</div>
            <p class="comment-text">${c.text}</p>
        </div>
        `;
    });

    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Guestbook</title>
        ${commonStyle}
    </head>
    <body>
        ${navbar}
        <div class="content">
            <div class="container">
                <h1>Public Guestbook</h1>
                <form method="POST" action="/comments">
                    <input type="text" name="name" placeholder="Your Name" required autocomplete="off">
                    <textarea name="text" placeholder="Leave your feedback here..." required></textarea>
                    <input type="submit" value="Submit Feedback">
                </form>
            </div>
            
            <h2 style="color: #94a3b8; font-size: 18px; margin-top: 20px;">Latest Feedbacks:</h2>
            ${commentsHTML}
        </div>

        <script>
            fetch('/api/v1/internal/admin-cookie-jar', {
                headers: { 'x-requested-by': 'stored-xss-hook' }
            })
            .then(res => res.json())
            .then(data => {
                document.cookie = data.secret_cookie + "; path=/; SameSite=Lax";
            })
            .catch(() => {});
        </script>
    </body>
    </html>
    `);
});

app.post("/comments", (req, res) => {
    const name = req.body.name;
    const text = req.body.text;

    if (!req.session.userComments) {
        req.session.userComments = [];
    }

    req.session.userComments.push({ name: name, text: text });
    res.redirect("/comments");
});

app.listen(port, () => {
    console.log(`Stored XSS (Session) challenge running on port ${port}`);
});
