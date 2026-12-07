<template>
	<div class="block">
		<slot></slot>
	</div>
</template>

<style scoped>
.block {
	border: 1px solid var(--star-ui-border-color-bold);
	border-radius: var(--star-ui-border-radius-base);
	padding: var(--star-ui-default-padding);
	width: 80%;
	margin: var(--star-ui-default-padding) auto;
}
</style>
