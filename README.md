# Novex Marketplace Setup Bot

A Discord.js v14 bot that adds the marketplace layout to an **existing** Discord server.
It creates roles, categories, text channels, forum channels and forum tags.

## What it creates

- 20 marketplace, staff, customer and notification roles
- Information, Marketplace, Community, Support, Staff, Logs and Extra categories
- Five main marketplace forums: Script Services, Discord Services, Roblox Services, Social Boosts and App Services
- Additional forums for reviews, suggestions, staff applications and freebies
- Forum tags for each service type
- Private Staff and Logs categories
- Seller-only listing creation in the main marketplace forums, while members can browse and reply

## Safety / existing server behaviour

- It does **not** delete anything.
- It reuses roles with an exact matching name.
- It reuses channels with the same name, type and parent category.
- Existing matching roles, categories and channels are **not modified**. This avoids unexpectedly changing your existing server's permissions.
- New roles are not automatically assigned to people. Assign staff, sellers, customers and notification roles yourself after setup.
- The `Owner` and `Co-Owner` roles are created with Administrator permission. Only give these roles to trusted people.
- `open-a-ticket` is a normal text channel placeholder; this bot does not include a ticket system.

## Requirements

- Node.js 20.11.0 or newer
- A Discord application and bot
- Bot invited to the target server with **Manage Roles**, **Manage Channels**, **View Channels**, and **Send Messages** permissions
- The bot's highest role must be above the roles it needs to manage. It is easiest to move the bot role near the top of the server role list.

## Configure

1. Create an application at https://discord.com/developers/applications.
2. Open **Bot** and create/reset the bot token.
3. Under **OAuth2 > URL Generator**, select `bot` and `applications.commands`.
4. Select these bot permissions: `Administrator` (easiest setup), or at minimum `Manage Roles`, `Manage Channels`, `View Channels`, `Send Messages`, `Read Message History`, `Manage Messages`, `Create Public Threads`, `Send Messages in Threads`, and `Add Reactions`.
5. Invite the bot to the existing server you want to configure.
6. Copy `.env.example` to `.env` and fill in:

```env
DISCORD_TOKEN=your_bot_token
CLIENT_ID=your_application_id
GUILD_ID=your_server_id
```

`GUILD_ID` is optional. Set it to your server ID to register the slash command in that server quickly. Leave it blank to register globally (global commands may take longer to appear).

## Run locally

```bash
npm install
npm start
```

The HTTP status page is available at `http://localhost:10000/` and `/health`.

The bot registers `/setup-marketplace` when it starts. In your server, run:

```text
/setup-marketplace confirm:true
```

Only server members with Administrator permission can run the setup command.

## Deploy on Render (Free Web Service)

1. Upload the contents of this project to a GitHub repository.
2. In Render, choose **New + → Web Service**, then connect that repository.
3. Set **Runtime** to Node, **Build Command** to `npm install`, and **Start Command** to `npm start`.
4. Choose the **Free** instance type.
5. Add these environment variables under **Environment**:
   - `DISCORD_TOKEN` = your Discord bot token
   - `CLIENT_ID` = your Discord application/client ID
   - `GUILD_ID` = your target server ID (recommended)
6. Set **Health Check Path** to `/health` and deploy.
7. In the logs, wait for both `HTTP health server listening...` and `Logged in as ...`.
8. In your Discord server, run `/setup-marketplace confirm:true`.

The included `render.yaml` can also configure the service when using Render Blueprints.

### Render free-plan limitation

Render Free web services can spin down after 15 minutes without inbound HTTP requests or incoming messages on an existing WebSocket connection. They can take about a minute to wake. The Discord bot uses an outbound WebSocket connection to Discord; Render's WebSocket activity rule may help keep an active connection awake, but Render can still restart free services and does not guarantee always-on uptime. This is suitable for testing/hobby use, not reliable 24/7 production hosting. Free instances also have an ephemeral filesystem, so do not store important data locally.

## Important notes

- Do not share your bot token or commit `.env` to GitHub.
- The bot cannot create roles above its own highest role. Move its role above the new roles if Discord reports a hierarchy error.
- Discord has a 500-channel server limit. If the server is near the limit, some channels may fail; the command reports errors.
- Existing same-name channels in the correct category are reused, but their forum tags and permissions are not updated. You can edit those manually if needed.
- Social boost listings should comply with the relevant platform's terms and policies. Do not list fake engagement, compromised accounts or other prohibited services.
