<template>
	<Block>
		<h2>在线设备</h2>
		<Table :columns="col" :data="logins" record-key="authToken">
			<template #render_ua_display="{ record }">
				{{ renderUA(record.ua) }}
			</template>
			<template #render_time_display="{ record }">
				{{ dayjs(record.time).format('YYYY-MM-DD HH:mm:ss') }}
			</template>
			<template #render___option="{record}">
				<Button @click="handleLogout(record.authToken)">登出</Button>
			</template>
		</Table>
    <div>*注意，登出后，对应客户端不会立刻掉线，直到对应客户端重新向服务器申请授权，通常这最多需要5分钟时间</div>
	</Block>
</template>
<script setup lang="ts">
import Block from "@/component/block.vue";
import { useRequest } from "@thestarweb/star-framework-app-web-vue";
import { Button, Table, TableColumn } from "@thestarweb/ui";
import dayjs from "dayjs";
import { UAParser } from "ua-parser-js";
import { onMounted, ref } from "vue";

type Logins = { ip: string; ua: string; time: any, authToken: string };

const logins = ref<Logins[]>([])
const request = useRequest()
async function loadLogins(){
  const loginsValue = await request.post('self:/home/logins',{})
  logins.value=loginsValue;
}
onMounted(loadLogins);

function renderUA(ua: string) {
	const tUA = UAParser(ua);
	return `${tUA.browser} on ${tUA.device}`;
}

const col: TableColumn<Logins>[] = [
	{ key: "ip", header: "ip" },
	{ key: "ua_display", header: "登录设备" },
	{ key: "time_display", header: "登录时间" },
	{ key: "__option", header: "操作" },
];
async function handleLogout(token: string){
  await request.post('self:/home/logoutOtherOfSelf',{body:{token}})
	await loadLogins()
}
</script>
