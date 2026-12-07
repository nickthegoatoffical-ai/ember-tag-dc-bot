# PlayFab Discord Bot (Vercel)

Slash commands: `/check`, `/userinfo`, `/playfabban`, `/givecosmetic`.
`/playfabban` and `/givecosmetic` need the Manage Messages permission.
Visit your Vercel URL to see an Online / Offline status page.

This version uses Discord "interactions" (Discord calls your Vercel URL when a command is used), because Vercel can't keep a bot connected 24/7. Side effect: the bot shows as offline in Discord's member list, but the commands still work. Use the status page to check health.

## Step 1: Discord application
1. discord.com/developers/applications -> New Application
2. **General Information**: copy **Application ID** (`DISCORD_CLIENT_ID`) and **Public Key** (`DISCORD_PUBLIC_KEY`)
3. **Bot** tab: Reset Token, copy it (`DISCORD_TOKEN`)
4. **OAuth2 -> URL Generator**: tick `bot` and `applications.commands`, open the link, add the bot to your server
5. In Discord: Settings -> Advanced -> Developer Mode ON. Right-click your server -> Copy Server ID (`DISCORD_GUILD_ID`)

## Step 2: PlayFab values
PlayFab Game Manager -> your title -> Settings:
- Title ID (General tab) -> `PLAYFAB_TITLE_ID`
- Secret key (Secret Keys tab) -> `PLAYFAB_SECRET_KEY`
- Catalog name your cosmetics are in -> `PLAYFAB_CATALOG_VERSION` (default `legacy`)

## Step 3: Put the code on GitHub
Create a new **private** GitHub repo and upload everything in this folder (not `.env`, it's already git-ignored).

## Step 4: Deploy on Vercel
1. vercel.com -> Add New -> Project -> import your repo
2. Before clicking Deploy, open **Environment Variables** and add all 7 from `.env.example` with your values
3. Click Deploy. You get a URL like `https://your-bot.vercel.app`
4. Open that URL: the status page should say **Online** and show your bot's name

## Step 5: Connect Discord to Vercel
1. Developer Portal -> your app -> General Information
2. Paste `https://your-bot.vercel.app/api/interactions` into **Interactions Endpoint URL** and Save
3. Discord tests it; "Successfully updated" means it's working

## Step 6: Register the slash commands (once)
On your computer (Node 20+ installed):
```
npm install
cp .env.example .env     # fill in your values
npm run register
```
Re-run `npm run register` whenever you change commands. Then try `/check` in your server.

## Notes
- Never commit `.env` or share your token / secret key. If leaked, reset them (Discord portal / PlayFab Secret Keys).
- Changed an env variable on Vercel? Redeploy for it to take effect.
- The old `/status` (change bot presence) command was removed: it needs a constant connection to Discord.
