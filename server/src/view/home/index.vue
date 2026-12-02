<template>
	<Block>
		<h1>欢迎回来</h1>
		<div>当前账号已登录在{{ count }}设备登录</div>
	</Block>
</template>

<script setup lang="ts">
import Block from "@/component/block.vue";
const {count} = defineProps<{count:number}>()
</script>
<style>
h1{
	margin: 0;
	padding: 0;
}
</style>