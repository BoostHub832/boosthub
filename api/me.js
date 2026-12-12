
const crypto = require("crypto");

module.exports = (req, res) => {
  try {
    const cookies = Object.fromEntries(
      (req.headers.cookie || "").split(";").map(c => {
        const i = c.trim().indexOf("=");
        return i < 0 ? ["", ""] : [
          c.trim().slice(0, i),
          c.trim().slice(i + 1)
        ];
      })
    );

    const token = cookies.boosthub_session;

    if (!token || !process.env.SESSION_SECRET) {
      return res.status(401).json({ error: "Not signed in" });
    }

    const parts = token.split(".");
    if (parts.length !== 2) {
      return res.status(401).json({ error: "Invalid session" });
    }

    const [session, signature] = parts;

    const expected = crypto
      .createHmac("sha256", process.env.SESSION_SECRET)
      .update(session)
      .digest("base64url");

    const a = Buffer.from(signature);
    const b = Buffer.from(expected);

    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ error: "Invalid session" });
    }

    const user = JSON.parse(
      Buffer.from(session, "base64url").toString()
    );

    if (!user.id || !user.expires || user.expires < Date.now()) {
      return res.status(401).json({ error: "Session expired" });
    }

    return res.status(200).json({
      id: user.id,
      username: user.username
    });

  } catch (error) {
    return res.status(500).json({ error: "Server error" });
  }
};
