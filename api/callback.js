
const crypto = require("crypto");

module.exports = async (req, res) => {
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

    const params = new URLSearchParams(req.url.split("?")[1] || "");
    const code = params.get("code");
    const state = params.get("state");

    if (!code || !state || state !== cookies.discord_state) {
      return res.status(400).send("Invalid login request.");
    }

    const tokenResponse = await fetch(
      "https://discord.com/api/oauth2/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: process.env.DISCORD_CLIENT_ID,
          client_secret: process.env.DISCORD_CLIENT_SECRET,
          grant_type: "authorization_code",
          code,
          redirect_uri: process.env.DISCORD_REDIRECT_URI
        })
      }
    );

    const tokens = await tokenResponse.json();

    if (!tokenResponse.ok) {
      return res.status(400).send("Discord token exchange failed.");
    }

    const userResponse = await fetch(
      "https://discord.com/api/users/@me",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` }
      }
    );

    const user = await userResponse.json();

    if (!userResponse.ok) {
      return res.status(400).send("Could not retrieve Discord profile.");
    }

    const session = Buffer.from(JSON.stringify({
      id: user.id,
      username: user.global_name || user.username,
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000
    })).toString("base64url");

    const signature = crypto
      .createHmac("sha256", process.env.SESSION_SECRET)
      .update(session)
      .digest("base64url");

    res.setHeader("Set-Cookie", [
      `boosthub_session=${session}.${signature}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`,
      "discord_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
    ]);

    res.setHeader("Location", "/");
    return res.status(302).end();

  } catch (error) {
    return res.status(500).send("Login failed.");
  }
};
