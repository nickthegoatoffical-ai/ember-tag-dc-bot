import { banUsers, grantItemsToUser } from './playfab.js';

const MANAGE_MESSAGES = '8192'; // permission bit, as a string for Discord

// Command definitions (what Discord shows). Registered by scripts/register-commands.js
export const definitions = [
	{
		name: 'check',
		description: 'Checks to see if the bot is online by replying',
	},
	{
		name: 'userinfo',
		description: 'Shows when you joined this server',
	},
	{
		name: 'playfabban',
		description: 'Bans a player on PlayFab',
		default_member_permissions: MANAGE_MESSAGES,
		dm_permission: false,
		options: [
			{ type: 3, name: 'playerid', description: 'The PlayFab ID of the player to ban', required: true },
			{ type: 4, name: 'banduration', description: 'The ban duration in hours', required: true, min_value: 1 },
			{ type: 3, name: 'banreason', description: 'The reason for the ban', required: true },
		],
	},
	{
		name: 'givecosmetic',
		description: 'Gives a cosmetic to a player using the item ID',
		default_member_permissions: MANAGE_MESSAGES,
		dm_permission: false,
		options: [
			{ type: 3, name: 'playerid', description: 'The PlayFab ID to give the cosmetic to', required: true },
			{ type: 3, name: 'cosmeticcode', description: 'The cosmetic item ID to give', required: true },
		],
	},
];

const opt = (interaction, name) => interaction.data.options?.find(o => o.name === name)?.value;

// Handlers. `needsPerm` = requires Manage Messages (or Administrator).
// `slow` = talks to PlayFab, so we defer the reply and edit it afterwards.
export const handlers = {
	check: {
		run: async () => 'Hello',
	},
	userinfo: {
		run: async interaction => {
			const name = interaction.member?.user?.username ?? 'there';
			const joined = interaction.member?.joined_at ?? 'an unknown date';
			return `Ok ${name}, you joined on ${joined}.`;
		},
	},
	playfabban: {
		needsPerm: true,
		slow: true,
		run: async interaction => {
			const playerId = opt(interaction, 'playerid');
			const hours = opt(interaction, 'banduration');
			const reason = opt(interaction, 'banreason');
			try {
				await banUsers([{ PlayFabId: playerId, Reason: reason, DurationInHours: hours }]);
				return `Banned ${playerId} for ${hours}h. Reason: ${reason}`;
			} catch (error) {
				console.error('Error banning user:', error);
				return `Error banning user: ${error.message}`;
			}
		},
	},
	givecosmetic: {
		needsPerm: true,
		slow: true,
		run: async interaction => {
			const playerId = opt(interaction, 'playerid');
			const cosmetic = opt(interaction, 'cosmeticcode');
			try {
				await grantItemsToUser({
					PlayFabId: playerId,
					ItemIds: [cosmetic],
					CatalogVersion: process.env.PLAYFAB_CATALOG_VERSION || 'legacy',
				});
				return `Gave ${cosmetic} to player ${playerId}.`;
			} catch (error) {
				console.error('Error giving cosmetic:', error);
				return `Error giving cosmetic: ${error.message}`;
			}
		},
	},
};

export function hasPermission(interaction) {
	const perms = BigInt(interaction.member?.permissions ?? 0);
	return (perms & 8192n) !== 0n || (perms & 8n) !== 0n; // Manage Messages or Administrator
}
