BOOSTHUB DISCORD SIGN-IN STARTER

1. Upload all files and folders in this project to the root of your GitHub repository.
2. Import that repository into Vercel.
3. In Vercel Project Settings > Environment Variables, add:
   DISCORD_CLIENT_ID = your Discord Application ID
   DISCORD_CLIENT_SECRET = your Discord OAuth2 Client Secret
   DISCORD_REDIRECT_URI = https://YOUR-VERCEL-DOMAIN/api/callback
   SESSION_SECRET = a long random secret (do not share it)
4. In Discord Developer Portal > your app > OAuth2 > Redirects, add the exact same DISCORD_REDIRECT_URI.
5. Redeploy the Vercel project after setting variables.

Keep the Client Secret and SESSION_SECRET private. Never put them in index.html or GitHub.

This starter implements Discord identify sign-in only. It does not yet persist credits, streaks, or submissions; those require a database and server-side verification before public launch.
