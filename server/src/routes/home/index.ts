import { LoginService } from "@/service/login.service";
import {
	Context,
	Layout,
	Post,
	View,
} from "@thestarweb/star-framework-app-web";
import { VueRender } from "@thestarweb/star-framework-app-web-vue";
import { Inject } from "@thestarweb/star-framework-di";
import { RequireLogin } from "@thestarweb/star-web-user-center-sdk";

@Layout(new VueRender(() => import("@/view/home/layout.vue")))
@RequireLogin()
export class HomeRoute {
	@SFSideOnly("server")
	@Inject()
	loginService!: LoginService;
	@View("", new VueRender(() => import("@/view/home/index.vue")))
	index() {
		//
	}
	@View("safe", new VueRender(() => import("@/view/home/safe.vue")))
	safe() {
		//
	}
	@Post("logout")
	async logout(@Context("cookie") { token }: { token: string }) {
		await this.loginService.logout(token)
	}
}
