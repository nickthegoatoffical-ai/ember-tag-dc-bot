// Calls the PlayFab REST API directly (no SDK needed).
async function pf(path, body) {
	const res = await fetch(`https://${process.env.PLAYFAB_TITLE_ID}.playfabapi.com${path}`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'X-SecretKey': process.env.PLAYFAB_SECRET_KEY,
		},
		body: JSON.stringify(body),
	});
	const json = await res.json().catch(() => ({}));
	if (!res.ok || json.code !== 200) {
		throw new Error(json.errorMessage || json.error || `PlayFab error (HTTP ${res.status})`);
	}
	return json.data;
}

export const banUsers = bans => pf('/Admin/BanUsers', { Bans: bans });
export const grantItemsToUser = request => pf('/Server/GrantItemsToUser', request);
