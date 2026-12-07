<template>
	<Page :menu="menu">
		<template #headerRight>
			<div class="login-info">
				<img :src="headImage" class="head-image" />
				{{ user?.username }}
				<a href="javascript:void(0)" @click="handleLogout">退出</a>
			</div>
		</template>
		<div class="main">
			<sf-route />
		</div>
		<footer>
			<Version />
		</footer>
	</Page>
</template>
<script setup lang="ts">
import Version from "@/component/version.vue";
import { authTokenKey, refreshTokenKey } from "@/const/keys";
import { usePrefix, useRequest } from "@thestarweb/star-framework-app-web-vue";
import { LoginInfo } from "@thestarweb/star-web-user-center-sdk";
import { MenuItem, Page } from "@thestarweb/ui";
import { inject, Ref, watch } from "vue";
import Cookies from "js-cookie";
import { useHead } from "@/utils/use-head";
const user = inject<Ref<LoginInfo | null>>("user");
watch(
	() => user,
	() => {
		if (!user?.value) {
			history.pushState("", "", `${prefix}login`);
		}
	},
	{ deep: true },
);

const prefix = usePrefix();
const menu: MenuItem[] = [
	{ title: "首页", path: `${prefix}home` },
	{ title: "账号安全", path: `${prefix}home/safe` },
];
let isLogout = false;
const headImage = useHead(() => user?.value?.uid as any);
const request = useRequest();
async function handleLogout() {
	if (isLogout) return;
	isLogout = true;
	try {
		await request.post("self:/home/logout", {});
		localStorage.removeItem(refreshTokenKey);
		Cookies.remove(authTokenKey);
		if (user) {
			user.value = null;
		}
	} finally {
		isLogout = false;
	}
}
</script>
<style lang="css" scoped>
.main {
	max-width: 80%;
	margin: 20px auto;
}
.login-info {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: var(--star-ui-default-padding);
}
.head-image {
	width: 32px;
	height: 32px;
	border-radius: var(--star-ui-default-padding);
}
</style>
