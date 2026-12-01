<template>
	<div class="register-box" @keypress.enter="handleRegister">
		<h1>注册</h1>
		<Input v-model="data.username" placeholder="用户名" />
		<Input v-model="data.password" placeholder="密码" type="password" />
		<Input
			v-model="data.password_check"
			placeholder="确认密码"
			type="password"
		/>
		<Button theme="primary" :loading="loading" @click="handleRegister">
			注册
		</Button>
		<Button :href="`${prefix}login`">已有账号？直接登录</Button>
	</div>
	<footer>
		<Version />
	</footer>
</template>

<script setup lang="ts">
import Version from "@/component/version.vue";
import { authTokenKey, refreshTokenKey } from "@/const/keys";
import { LoginInfo } from "@/interceptor/login.interceptor";
import { LoginMode } from "@/service/login.service";
import { parseJWT } from "@/utils/parse-jwt";
import { usePrefix, useRequest } from "@thestarweb/star-framework-app-web-vue";
import { Button, Input, notification } from "@thestarweb/ui";
import Cookies from "js-cookie";
import { inject, reactive, Ref, ref, watch } from "vue";

const user = inject<Ref<LoginInfo>>("user");
const prefix = usePrefix();
watch(
	() => user,
	() => {
		if (user?.value) {
			history.pushState(null, "", `${prefix}home`);
		}
	},
	{ deep: true },
);

const data = reactive({ username: "", password: "", password_check: "" });
const request = useRequest();
const loading = ref(false);

const cookPath = prefix;
async function handleRegister() {
	if (loading.value) return;
	if (!data.username) {
		return;
	}
	if (data.password.length < 6) {
		notification({ theme: "danger", title: "密码至少需要6位" });
		return;
	}
	if (data.password_check !== data.password) {
		notification({ title: "校验失败", message: "两次输入密码不一致" });
	}
	loading.value = true;
	try {
		await request.post("self:/register", {
			body: {
				username: data.username,
				password: data.password,
			},
		});
		notification({
			theme: "success",
			title: "注册成功",
			message: "正在跳转到登录页面",
		});
		history.pushState(null, "", `${prefix}login`);
	} catch (e) {
		notification({
			theme: "warning",
			title: "注册失败",
			message:
				e instanceof Error && e.message
					? e.message
					: "服务器响应异常，请稍后重试",
		});
		throw e;
	} finally {
		loading.value = false;
	}
}
</script>
<style scoped>
h1 {
	margin: 0;
}
.register-box {
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	border: 1px solid var(--star-ui-border-color-bold);
	display: flex;
	flex-direction: column;
	padding: calc(2 * var(--star-ui-default-padding));
	gap: var(--star-ui-default-padding);
	border-radius: var(--star-ui-border-radius-base);
}
footer {
	position: absolute;
	top: 100%;
	left: 50%;
	transform: translate(-50%, -100%);
}
</style>
