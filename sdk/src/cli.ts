import type { SFPluging } from "@thestarweb/star-framework-cli";
export function SUCSDK_Plugin(): SFPluging {
	return {
		name: "star-user-center-sdk",
		sideOnlyConfig: [
			{
				import: "",
				name: "ApplyUserFun",
				side: "server",
				type: "include",
				whenDecorator: { enable: true, removeSelfOny: true },
			},
		],
	};
}
