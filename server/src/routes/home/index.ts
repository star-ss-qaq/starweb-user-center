import { LoginService } from "@/service/login.service";
import { checkPassword } from "@/utils/password";
import {
	Body,
	Context,
	Layout,
	Post,
	ServerError,
	View,
} from "@thestarweb/star-framework-app-web";
import { VueRender } from "@thestarweb/star-framework-app-web-vue";
import { Inject } from "@thestarweb/star-framework-di";
import { RequireLogin, Uid } from "@thestarweb/star-web-user-center-sdk";

@Layout(new VueRender(() => import("@/view/home/layout.vue")))
@RequireLogin()
export class HomeRoute {
	@SFSideOnly("server")
	@Inject()
	loginService!: LoginService;
	@View("", new VueRender(() => import("@/view/home/index.vue")))
	async index(@Uid() uid: number) {
		const count = await this.loginService.loginCount(uid);
		return { count };
	}
	@View("safe", new VueRender(() => import("@/view/home/safe/index.vue")))
	safe: undefined;
	@Post("logins")
	async logins(@Uid() uid: number) {
		return await this.loginService.logins(uid);
	}
	@Post("logout")
	async logout(@Context("cookie") { token }: { token: string }) {
		await this.loginService.logout(token);
	}
	@Post("logoutOtherOfSelf")
	async logoutOtherOfSelf(@Uid() uid: number, @Body("token") token: string) {
		await this.loginService.logoutOuterOfSelf(token, uid);
	}
	@Post("change-password")
	async changePassword(
		@Uid() uid: number,
		@Body("oldPassword") oldPassword: string,
		@Body("newPassword") newPassword: string,
	) {
		if(!oldPassword) throw new ServerError('未输入原密码');
		const newPassError = checkPassword(newPassword)
		if(newPassError) throw new ServerError(newPassError);
		await this.loginService.changePassword(uid, oldPassword, newPassword);
	}
}
