<template>
	<Block>
		<h2>修改密码</h2>
		<div class="reset-password" @keypress.enter="handleSubmit">
			<Input type="password" placeholder="原密码" v-model="data.oldPassword" />
			<Input type="password" placeholder="新密码" v-model="data.newPassword" />
			<Input type="password" placeholder="确认密码" v-model="data.checkPassword" />
			<Button :loading="loading" theme="primary" @click="handleSubmit">修改密码</Button>
		</div>
	</Block>
</template>
<script setup lang="ts">
import Block from "@/component/block.vue";
import { checkPassword } from "@/utils/password";
import { useRequest } from "@thestarweb/star-framework-app-web-vue";
import { Button, Input, notification } from "@thestarweb/ui";
import { ref } from "vue";
const data = ref({ oldPassword: "", newPassword: "", checkPassword: "" });
const request = useRequest();
const loading = ref(false);
async function handleSubmit() {
	if (loading.value) return;
	if (!data.value.oldPassword) {
		notification({ title: "请输入原密码" });
		return;
	}
	let newPassError = checkPassword(data.value.newPassword);
	if (newPassError) {
		notification({ title: "密码不符合要求", message: newPassError });
		return;
	}
	if (data.value.checkPassword !== data.value.newPassword) {
		notification({ title: "两次输入密码不一致" });
		return;
	}
	loading.value = true;
	try {
		await request.post("self:/home/change-password", {
			body: data.value,
		});
	} finally {
		loading.value = false;
	}
}
</script>
<style scoped>
.reset-password {
	display: flex;
	flex-direction: column;
	gap: var(--star-ui-default-padding);
}
</style>
