const REQUIRED = [
	'DISCORD_TOKEN',
	'DISCORD_PUBLIC_KEY',
	'DISCORD_CLIENT_ID',
	'DISCORD_GUILD_ID',
	'PLAYFAB_TITLE_ID',
	'PLAYFAB_SECRET_KEY',
];

// Powers the status page. "Online" = all env variables set AND Discord accepts the bot token.
export async function GET() {
	const missing = REQUIRED.filter(name => !process.env[name]);

	let botName = null;
	if (process.env.DISCORD_TOKEN) {
		try {
			const res = await fetch('https://discord.com/api/v10/users/@me', {
				headers: { Authorization: `Bot ${process.env.DISCORD_TOKEN}` },
			});
			if (res.ok) botName = (await res.json()).username;
		} catch {
			// treated as offline below
		}
	}

	return Response.json(
		{
			online: missing.length === 0 && botName !== null,
			bot: botName,
			missing,
			tokenValid: botName !== null,
			checkedAt: new Date().toISOString(),
		},
		{ headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } },
	);
}
