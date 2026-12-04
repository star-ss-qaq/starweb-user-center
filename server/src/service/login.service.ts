import { db } from "@/database";
import { tokens } from "@/database/tokens";
import { ServerError } from "@thestarweb/star-framework-app-web";
import { Or, Raw } from "@thestarweb/star-framework-db";
import { createHash } from "crypto";
import jwt, { JwtPayload } from "jsonwebtoken";

export enum LoginMode {
	UserName = 1,
	Uid = 2,
}
export interface RegisterProp {
	username: string;
	password: string;
}
export interface LoginProp {
	mode: LoginMode;
	username: string | number;
	password: string;
	remember?: boolean;
	ip: string;
	ua: string;
}
const defaultKey = "sucs";

const akMaxTime = 60 * 60;
const rkMaxTime = 30 * 24 * 60 * 60;

@SFSideOnly("server")
export class LoginService {
	passwordV1(password: string, salt: string) {
		return createHash("sha1")
			.update(createHash("sha1").update(password).digest("hex"))
			.update(salt)
			.digest("hex");
	}
	createPasswordData(password: string) {
		const s = this.randomStr(6);
		return {
			password: this.passwordV1(password, s),
			s,
		};
	}

	async register(username: string, password: string, ip: string) {
		const exist = await db
			.select("users")
			.addSelect("username")
			.where("username", username)
			.one();
		if (exist) {
			throw new ServerError("已存在同名用户");
		}
		await db.insert("users").data({
			...this.createPasswordData(password),
			username,
			regTime: new Date(),
			regIp: ip,
		});
	}
	async changePassword(uid: number, oldPass: string, newPass: string) {
		const res = await this.checkPassword({
			mode: LoginMode.Uid,
			username: uid,
			password: oldPass,
		});
		if (res.success) {
			await db
				.update("users")
				.set(this.createPasswordData(newPass))
				.where("uid", res.uid);
		} else {
			throw new ServerError("原密码不匹配");
		}
	}

	async checkPassword(prop: Pick<LoginProp, "username" | "mode" | "password">) {
		const p = await db
			.select("users")
			.addSelect("uid", "username", "password", "s")
			.where(
				prop.mode == LoginMode.UserName
					? { username: prop.username as string }
					: { uid: prop.username as number },
			)
			.one();
		// 添加随机延迟，避免被探测密码比较的时间
		await new Promise((r) => setTimeout(r, Math.random() * 200));
		const success =
			this.passwordV1(prop.password, p?.s || "xxxxxx") === p?.password;
		return success
			? {
					success,
					uid: p.uid,
					username: p.username,
				}
			: { success };
	}
	private randomStr(length: number) {
		const t = [Math.random().toString(36).substring(2)];
		if (t[0].length < length) {
			let times = Math.ceil(length / t[0].length) - 1;
			for (let i = 0; i < times; i++)
				t.push(Math.random().toString(36).substring(2));
		}
		return t.join("").substring(0, length);
	}
	private createAuthToken() {
		return this.randomStr(tokens.columns.authToken.length);
	}
	private createRefreshToken() {
		return this.randomStr(tokens.columns.refreshToken.length);
	}
	private createJWT(
		uid: number,
		username: string,
		authToken: string,
		bindIp: string,
	) {
		return jwt.sign({ uid, username, authToken, bindIp }, defaultKey, {
			expiresIn: "5m",
		});
	}
	async login(prop: LoginProp) {
		// 登录速率限制
		await db
			.delete("loginLimit")
			.where("time", "<", Date.now() / 1000 - 5 * 60);
		const { count } = await db
			.select("loginLimit")
			.count("*", "count")
			.where(Or({ ip: prop.ip }, { id: prop.username }))
			.one();
		if (count >= 5) {
			throw new ServerError("短时间内尝试次数过多");
		}
		await db
			.insert("loginLimit")
			.data({ ip: prop.ip, id: `${prop.username}`, time: new Date() });
		const { uid, username, success } = await this.checkPassword(prop);
		if (success) {
			const authToken = this.createAuthToken();
			const refreshToken = prop.remember ? this.createRefreshToken() : null;
			const now = new Date();
			await db.insert("tokens").data({
				authToken,
				refreshToken,
				loginTime: now,
				uid,
				loginIp: prop.ip,
				activeTime: now,
				activeIp: prop.ip,
				ua: prop.ua,
			});

			return {
				success,
				authToken: this.createJWT(uid, username, authToken, prop.ip),
				refreshToken,
			};
		}
		return {
			success,
		};
	}
	async logout(token: string) {
		const ret = jwt.verify(token, defaultKey, {
			ignoreExpiration: true,
		}) as JwtPayload;
		await db.delete("tokens").where("authToken", ret.authToken);
	}
	async logoutOuterOfSelf(token: string, uid: number) {
		await db.delete("tokens").where("authToken", token).where("uid", uid);
	}
	async checkToken(
		token: string,
		ua: string,
		ip: string,
		allowRefresh = false,
	) {
		try {
			const ret = jwt.verify(token, defaultKey, {
				ignoreExpiration: true,
			}) as JwtPayload;
			if (
				ret.bindIp !== ip ||
				ret.exp! * 1000 < Date.now() + (allowRefresh ? 20000 : 0)
			) {
				let { authToken } = ret;
				const res = await db
					.select("tokens")
					.addSelect("uid", "activeIp")
					.join("users")
					.on("users.uid", "tokens.uid")
					.addSelect("users.username")
					.where("authToken", authToken)
					.where("ua", ua)
					// 如果token一小时都没有活跃，则作废这个token
					.where("activeTime", ">", Date.now() / 1000 - akMaxTime)
					.one();
				if (!res) return null;
				const { uid, username, activeIp } = res;
				if (allowRefresh) {
					await this.removeToken();
					// TODO 完善IP检测等机制
					if (ip !== activeIp) {
						console.log("ip变更，更新token");
						const newToken = this.createAuthToken();
						await db
							.update("tokens")
							.set({
								activeIp: ip,
								activeTime: new Date(),
								authToken: newToken,
							})
							.where("authToken", authToken);
						authToken = newToken;
					} else {
						if (ip !== activeIp) {
							return null;
						}
						await db
							.update("tokens")
							.set({
								activeTime: new Date(),
							})
							.where("authToken", authToken);
					}
					return {
						uid,
						username,
						newToken: this.createJWT(uid, username, authToken, ip),
					};
				} else {
					return {
						uid,
						username,
					};
				}
			}
			return { uid: ret.uid, username: ret.username };
		} catch {}
		return null;
	}
	async refresh(oldRefreshToken: string, ip: string, ua: string) {
		await this.removeToken();
		const res = await db
			.select("tokens")
			.addSelect("uid")
			.join("users")
			.on("users.uid", "tokens.uid")
			.addSelect("users.username")
			.where("refreshToken", oldRefreshToken)
			// 如果token一小时都没有活跃，则作废这个token
			.where("activeTime", ">", Date.now() / 1000 - rkMaxTime)
			.where("ua", ua)
			.one();
		if (res) {
			const authToken = this.createAuthToken();
			const refreshToken = this.createRefreshToken();
			await db
				.update("tokens")
				.set({ authToken, refreshToken, activeIp: ip, activeTime: new Date() })
				.where("refreshToken", oldRefreshToken);
			return {
				success: true,
				authToken: this.createJWT(res.uid, res.username, authToken, ip),
				refreshToken,
			};
		}
		return {
			success: false,
		};
	}
	async loginCount(uid: number) {
		const { count } = await db
			.select("tokens")
			.count("*", "count")
			.where("uid", uid)
			.one();
		return count;
	}
	lastDeleteTime = 0;
	async removeToken() {
		let now = Date.now();
		if (this.lastDeleteTime > now - 60 * 1000) {
			return;
		}
		await db
			.delete("tokens")
			.where(
				Raw(
					(table) =>
						`((${table.refreshToken} IS NULL AND ${table.activeTime} < ${Date.now() / 1000 - akMaxTime}) OR (${table.activeTime} < ${Date.now() / 1000 - rkMaxTime}))`,
				),
			);
	}
	async logins(uid: number) {
		await this.removeToken();
		return await db
			.select("tokens")
			.addSelect(
				"activeIp",
				"activeTime",
				"loginIp",
				"loginTime",
				"ua",
				"authToken",
			)
			.where("uid", uid)
			.where(
				Raw(
					(table) =>
						`((${table.refreshToken} IS NULL AND ${table.activeTime} > ${Date.now() / 1000 - akMaxTime}) OR (${table.refreshToken} IS NOT NULL AND ${table.activeTime} > ${Date.now() / 1000 - rkMaxTime}))`,
				),
			);
	}
}
