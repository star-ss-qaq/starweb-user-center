export function parseJWT(jwt: string) {
	try {
		let base64 = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
		const padLength = (4 - (base64.length % 4)) % 4;
		base64 += "=".repeat(padLength);
		return JSON.parse(decodeURIComponent(escape(atob(base64))));
	} catch {}
}
