import { verifyKey } from 'discord-interactions';
import { waitUntil } from '@vercel/functions';
import { handlers, hasPermission } from '../lib/commands.js';

const json = body => Response.json(body);
const NO_MENTIONS = { parse: [] };

// Discord sends every slash command here as a signed POST request.
export async function POST(request) {
	const signature = request.headers.get('x-signature-ed25519');
	const timestamp = request.headers.get('x-signature-timestamp');
	const rawBody = await request.text();

	const valid =
		signature &&
		timestamp &&
		process.env.DISCORD_PUBLIC_KEY &&
		(await verifyKey(rawBody, signature, timestamp, process.env.DISCORD_PUBLIC_KEY));
	if (!valid) return new Response('Bad request signature', { status: 401 });

	const interaction = JSON.parse(rawBody);

	// Discord's endpoint check
	if (interaction.type === 1) return json({ type: 1 });

	if (interaction.type !== 2) return new Response('Unsupported', { status: 400 });

	const command = handlers[interaction.data.name];
	if (!command) {
		return json({ type: 4, data: { content: 'Unknown command.', flags: 64 } });
	}

	if (command.needsPerm && !hasPermission(interaction)) {
		return json({ type: 4, data: { content: 'No thanks', flags: 64 } });
	}

	// Fast commands: answer immediately.
	if (!command.slow) {
		const content = await command.run(interaction);
		return json({ type: 4, data: { content, allowed_mentions: NO_MENTIONS } });
	}

	// PlayFab commands: acknowledge now, then edit the reply when PlayFab responds.
	waitUntil(
		(async () => {
			const content = await command.run(interaction);
			await fetch(
				`https://discord.com/api/v10/webhooks/${interaction.application_id}/${interaction.token}/messages/@original`,
				{
					method: 'PATCH',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ content, allowed_mentions: NO_MENTIONS }),
				},
			);
		})(),
	);
	return json({ type: 5 });
}
