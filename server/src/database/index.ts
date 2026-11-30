import { join } from "node:path";
import { SFDB } from "@thestarweb/star-framework-db";
import { users } from "./users";
import { tokens } from "./tokens";
import { loginLimit } from "./login-limit";
import { permission } from "./permission";

export const db = SFSideSwitch({
	server: new SFDB(
		{
			database: {
				default: {
					name: process.env.DB_NAME,
					tables: {
						users,
						tokens,
						loginLimit,
						permission,
					},
				},
			},
			defaultDatabase: "default" as const,
		},
		process.env.MYSQL_CONNECTION
			? {
					type: "mysql",
					connection: process.env.MYSQL_CONNECTION,
				}
			: {
					type: "sqlite",
					file: process.env.SQLITE_FILE || join(process.cwd(), "./db.sqlite"),
				},
	),
})!;
if (process.env.NODE_ENV === "development") {
	SFSideSwitch({
		server: db.structHelper.update().then(() => {
			console.log("数据库结构已经更新");
		}),
	});
}
