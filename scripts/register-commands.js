// Run once (and again whenever you change commands): npm run register
import { definitions } from '../lib/commands.js';

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID || !DISCORD_GUILD_ID) {
	console.error('Missing DISCORD_TOKEN, DISCORD_CLIENT_ID or DISCORD_GUILD_ID. Fill in your .env file first.');
	process.exit(1);
}

console.log(`Registering ${definitions.length} commands...`);
const res = await fetch(
	`https://discord.com/api/v10/applications/${DISCORD_CLIENT_ID}/guilds/${DISCORD_GUILD_ID}/commands`,
	{
		method: 'PUT',
		headers: { Authorization: `Bot ${DISCORD_TOKEN}`, 'Content-Type': 'application/json' },
		body: JSON.stringify(definitions),
	},
);
const body = await res.json();
if (!res.ok) {
	console.error('Failed:', JSON.stringify(body, null, 2));
	process.exit(1);
}
console.log(`Done. Registered: ${body.map(c => '/' + c.name).join(', ')}`);
