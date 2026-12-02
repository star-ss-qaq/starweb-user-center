export function checkPassword(pass: string) {
	if (pass.length < 6) return "密码至少需要6位";
	if (pass.length > 128) return "密码最多128位";
	return "";
}
