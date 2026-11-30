<template>
	<sf-route />
</template>
<script setup lang="ts">
import { authTokenKey, refreshTokenKey } from "@/const/keys";
import { onMounted, ref, provide, shallowRef, watch, computed } from "vue";
import Cookies from "js-cookie";
import { usePrefix, useRequest } from "@thestarweb/star-framework-app-web-vue";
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
const prefix = usePrefix();
const cookPath = prefix;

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
				if (expIn < 20) {
					await request.post("self:/renewToken", {});
					return checkAK();
				} else {
					setTimeout(check, (expIn - 10) * 1000);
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
				Cookies.set(authTokenKey, res.authToken!, { path: cookPath });
				if (await checkAK()) {
					return;
				}
			}
			localStorage.removeItem(refreshTokenKey);
			Cookies.remove(authTokenKey, { path: cookPath });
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
