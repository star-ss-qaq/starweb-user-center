<template>
	<div class="user-info">
		<Block>
			<div class="star-ui-container">
				<div class="header">
					<img :src="headImage" />
					<h1>{{ user.username }}</h1>
				</div>
				<div class="info">
					<div>
						<div>注册时间</div>
						<div>{{ dayjs(user.regTime).format("YYYY-MM-DD HH:mm:ss") }}</div>
					</div>
					<div>
						<div>最后登录时间</div>
						<div>
							{{ dayjs(user.lastLoginTime).format("YYYY-MM-DD HH:mm:ss") }}
						</div>
					</div>
				</div>
			</div>
		</Block>
	</div>
</template>
<script setup lang="ts">
import Block from "@/component/block.vue";
import { useHead } from "@/utils/use-head";
import { useRoute } from "@thestarweb/star-framework-app-web-vue";
import dayjs from "dayjs";

const { user } = defineProps<{
	user: { username: string; regTime: string; lastLoginTime: string };
}>();
const router = useRoute();
const headImage = useHead(() => router.value.params!.uid as any);
</script>
<style scoped>
.user-info {
	padding: var(--star-ui-default-padding);
}
.header {
	display: flex;
	flex-direction: row;
	align-items: end;
	gap: var(--star-ui-default-padding);
	img {
		width: 80px;
		height: 80px;
		border-radius: var(--star-ui-default-padding);
	}
	h1 {
		margin: 0;
	}
}
.info > div {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: var(--star-ui-default-padding);
	margin-top: var(--star-ui-default-padding);
	> div {
		width: 50%;
	}
}
</style>
