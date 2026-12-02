<template>
	<Logins/>
	<ResetPassword />
</template>
<script setup lang="ts">
import ResetPassword from "./reset-password.vue";
import Logins from "./logins.vue";

</script>
<style>
h2 {
	margin: 0;
	padding: 0;
}
.block + .block {
	margin-top: 20px;
}
</style>
