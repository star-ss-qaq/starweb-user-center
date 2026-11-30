<template>
	<sf-route />
</template>
<script setup lang="ts">
import { authTokenKey, refreshTokenKey } from "@/const/keys";
import { onMounted, ref, provide, shallowRef, watch, computed } from "vue";
import Cookies from "js-cookie";
import { useRequest } from "@thestarweb/star-framework-app-web-vue";
import type { LoginInfo } from "@/interceptor/login.interceptor";
import { parseJWT } from "@/utils/parse-jwt";

const request = useRequest();
const userRaw = shallowRef<null | LoginInfo>(null);
let channel: BroadcastChannel | undefined;
const user = computed({
	get() {
		return userRaw.value;
	},
	set(v) {
		check();
		channel?.postMessage("");
	},
});
provide("user", user);

let timeout: NodeJS.Timeout | undefined;
async function check() {
	if (timeout) {
		clearTimeout(timeout);
		timeout = undefined;
	}
	await navigator.locks.request("check-login", async () => {
		async function checkAK() {
			const ak = Cookies.get(authTokenKey);
			if (!ak) return false;
			const ret = parseJWT(ak);
			if (ret) {
				const expIn = ret.exp - Date.now() / 1000;
				console.log(expIn);
				if (expIn < 20) {
					console.log("ak续期", expIn);
					await request.get("self:/", {});
					return checkAK();
				} else {
					setTimeout(check, expIn * 1000);
				}
				userRaw.value = ret;
				return true;
			}
			return false;
		}
		if (await checkAK()) {
			return;
		}

		const refreshToken = localStorage.getItem(refreshTokenKey);
		if (refreshToken) {
			const res = await request.post("self:/refreshToken", {
				body: refreshToken,
			});
			if (res.success) {
				localStorage.setItem(refreshTokenKey, res.refreshToken!);
				Cookies.set(authTokenKey, res.authToken!);
				if (await checkAK()) {
					return;
				}
			}
			localStorage.removeItem(refreshTokenKey);
			Cookies.remove(authTokenKey);
		}

		if (userRaw.value) {
			channel?.postMessage("");
			userRaw.value = null;
		}
	});
}
onMounted(() => {
	check();
	channel = new BroadcastChannel("user-change");
	channel.addEventListener("message", (ev) => {
		check();
	});
});
</script>
