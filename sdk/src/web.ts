import Cookies from "js-cookie";
import { LoginInfo } from "./user.server";

export function initWeb(
	baseUrl: string,
	onChange: (data: { user?: LoginInfo; ak?: string }) => void,
) {
	function start() {
		const iframe = document.createElement("iframe");
		iframe.style.display = "none";
		const url = new URL("./token-message", baseUrl);
		iframe.src = url.toString();
		window.addEventListener("message", (ev) => {
			if (ev.origin === url.origin && ev.source === iframe.contentWindow) {
				Cookies.set("token", ev.data.ak!);
				onChange(ev.data);
			}
		});
		document.body.append(iframe);
	}
	function getLoginPage() {
		const url = new URL("./login", baseUrl);
		return url.toString();
	}
	function openLogin() {
		open(getLoginPage(), "loginWindow", "width=400,height=500");
	}
	function getHeadImgUrl(uid: number) {
		const url = new URL(`./user/head/${uid}`, baseUrl);
		return url.toString();
	}
	return {
		start,
		getLoginPage,
		openLogin,
		getHeadImgUrl,
	};
}
