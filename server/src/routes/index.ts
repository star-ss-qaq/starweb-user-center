import {
	AddInterceptor,
	Layout,
	SubRoute,
} from "@thestarweb/star-framework-app-web";
import { Inject } from "@thestarweb/star-framework-di";
import { PublicRoute } from "./public/index.js";
import { cookieInterceptor } from "@/interceptor/cookie.interceptor.js";
import { HomeRoute } from "./home/index.js";
import { addInterceptor } from "@thestarweb/star-framework-app-web/src/interceptor/index.js";
import { createLoginInterceptor } from "@/interceptor/login.interceptor.js";
import { LoginService } from "@/service/login.service.js";
import { VueRender } from "@thestarweb/star-framework-app-web-vue";
import Global from "@/view/global.vue";
import { PermissionService } from "@/service/permission.service.js";

@AddInterceptor([cookieInterceptor])
@Layout(new VueRender(() => Global),(o) => ({
	...o,
	title: o.title ? `${o.title} - 星星站点用户中心` : "星星站点用户中心",
	htmlMeta: {
		...o.htmlMeta,
		viewport: "width=device-width, initial-scale=1.0",
	},
}))
export class Route {
	constructor(
		private loginService: SFSideOnly<"server", LoginService>,
		private permissionService: SFSideOnly<"server", PermissionService>,
	) {
		SFSideSwitch({
			server: addInterceptor(
				[
					cookieInterceptor,
					createLoginInterceptor(this.loginService, permissionService),
				],
				this,
			),
		});
	}
	@Inject()
	@SubRoute("")
	public!: PublicRoute;

	@Inject()
	@SubRoute("home")
	home!: HomeRoute;
}
