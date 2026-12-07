import { definitions } from '../lib/commands.js';

export async function GET(request) {
	const key = new URL(request.url).searchParams.get('key');
	if (!process.env.REGISTER_SECRET || key !== process.env.REGISTER_SECRET) {
		return new Response('Forbidden', { status: 403 });
	}
	const res = await fetch(
		`https://discord.com/api/v10/applications/${process.env.DISCORD_CLIENT_ID}/guilds/${process.env.DISCORD_GUILD_ID}/commands`,
		{
			method: 'PUT',
			headers: { Authorization: `Bot ${process.env.DISCORD_TOKEN}`, 'Content-Type': 'application/json' },
			body: JSON.stringify(definitions),
		},
	);
	const body = await res.json();
	if (!res.ok) return Response.json({ ok: false, error: body }, { status: 500 });
	return Response.json({ ok: true, registered: body.map(c => '/' + c.name) });
}
