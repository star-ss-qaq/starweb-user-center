import { db } from "@/database";
import {
	Get,
	Param,
	ResponseWithMeta,
	View,
} from "@thestarweb/star-framework-app-web";
import { VueRender } from "@thestarweb/star-framework-app-web-vue";

export class UserRoute {
	@View(":uid", new VueRender(() => import("@/view/user/index.vue")))
	async index(@Param("uid") uid: number) {
		const user = await db
			.select("users")
			.addSelect("username", "regTime", "lastLoginTime")
			.where("uid", uid)
			.one();
		if (!user) return new ResponseWithMeta(null, { code: 404 });
		return { user };
	}
	@Get("head/:uid")
	async getHead(@Param("uid") uid: number) {
		const u = await db
			.select("users")
			.addSelect("username")
			.where("uid", uid)
			.one();
		if (!u) return new ResponseWithMeta(null, { code: 404 });
		return new ResponseWithMeta(
			new ReadableStream({
				start(controller) {
					controller.enqueue(
						Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
<defs><linearGradient id="background" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl(198, 70%, 44%)"/><stop offset="1" stop-color="hsl(280, 64%, 37%)"/></linearGradient></defs>
<rect x="0" y="0" width="128" height="128" fill="url(#background)"/>
<text x="64" y="64" style='dominant-baseline:middle;text-anchor:middle;' font-family="system-ui, sans-serif" font-size="51.2" font-weight="600" fill="white">${u.username.slice(0, 2)}</text>
</svg>`),
					);
					controller.close();
				},
			}),
			{
				header: { "content-type": "image/svg+xml" },
			},
		);
	}
}
