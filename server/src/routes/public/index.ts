import { LoginInfo, User } from "@/interceptor/login.interceptor";
import { LoginProp, LoginService } from "@/service/login.service";
import { PermissionService } from "@/service/permission.service";
import { checkPassword } from "@/utils/password";
import {
	Body,
	Get,
	getSfRequest,
	Header,
	Ip,
	LocationTo,
	Post,
	ServerError,
	View,
} from "@thestarweb/star-framework-app-web";
import { VueRender } from "@thestarweb/star-framework-app-web-vue";
import { Prefix } from "@thestarweb/star-framework-app-web/src/params";
import { Inject } from "@thestarweb/star-framework-di";

export class PublicRoute {
	@SFSideOnly("server")
	@Inject()
	loginService!: LoginService;

	@SFSideOnly("server")
	@Inject()
	private permissionService!: PermissionService;
	@Get("/")
	index(@Prefix() prefix: string, @User() user?: any) {
		if (user) {
			return new LocationTo(`${prefix}home`);
		}
		return new LocationTo(`${prefix}login`);
	}
	@View("login", new VueRender(() => import("@/view/public/login.vue")))
	loginPage() {
		//
	}
	@Post("login")
	async login(
		@Body() prop: Omit<LoginProp, "ip" | "ua">,
		@Ip() ip: string,
		@Header("user-agent") ua: string,
	) {
		return await this.loginService.login({ ...prop, ip, ua });
	}

	@View("register", new VueRender(() => import("@/view/public/register.vue")))
	registerPage: undefined;
	@Post("register")
	async register(
		@Body() { username, password }: { username: string; password: string },
		@Ip() ip: string,
	) {
		if (!username) throw new ServerError("请输入用户名");
				const newPassError = checkPassword(password)
				if(newPassError) throw new ServerError(newPassError);
		return await this.loginService.register(username, password, ip);
	}

	@Post("renewToken")
	renewToken: undefined;
	@Post("refreshToken")
	async refreshToken(
		@Body() token: string,
		@Ip() ip: string,
		@Header("user-agent") ua: string,
	) {
		return await this.loginService.refresh(token, ip, ua);
	}
	@Post("/check")
	async check(
		@Body()
		{ system, withPermission }: { withPermission?: string[]; system: string },
		@User() user?: LoginInfo,
	): Promise<{ user: LoginInfo; hasPermission: boolean }> {
		let hasPermission = true;
		if (withPermission?.length) {
			if (user) {
				hasPermission = await this.permissionService.checkPermissions(
					user.uid,
					system,
					withPermission,
				);
			} else {
				hasPermission = false;
			}
		}
		return { user: user!, hasPermission };
	}

	async getAllowUrl() {
		const meta = await getSfRequest().get("sf-web-runtime:/service-meta", {});
		return meta.flatMap((m) => m.meta?.["info-for-sucs"]?.baseUrl || []);
	}
	@View(
		"/token-message",
		new VueRender(() => import("@/view/token-message.vue")),
	)
	async tokenMessage(@Header("referer") referer: string) {
		const meta = await getSfRequest().get("sf-web-runtime:/service-meta", {});
		const allowUrl = meta.flatMap(
			(m) => m.meta?.["info-for-sucs"]?.baseUrl || [],
		);
		if (!allowUrl.some((i) => referer.startsWith(i))) {
			throw new ServerError("this url is not allow", 403);
		}

		const url = new URL(referer);
		return { origin: url.origin };
	}
}
