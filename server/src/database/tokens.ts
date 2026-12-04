import type { TableSchema } from "@thestarweb/star-framework-db";

export const tokens = {
	name: "tokens",
	columns: {
		authToken: { type: "string", length: 20 },
		refreshToken: { type: "string", length: 100, nullable: true },
		uid: { type: "int" },
		loginTime: { type: "int-datetime" },
		loginIp: { type: "string", length: 128 },
		ua: { type: "string", length: 500 },
		activeTime: { type: "int-datetime" },
		activeIp: { type: "string", length: 128 },
	},
	primaryKey: ["refreshToken"],
	indexes: [
		{ columns: "authToken", type: "unique" },
		{ columns: "uid" },
		{ columns: "activeTime" },
	],
} satisfies TableSchema;
