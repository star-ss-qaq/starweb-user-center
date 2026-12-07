import { usePrefix } from "@thestarweb/star-framework-app-web-vue";
import { computed } from "vue";

export function useHead(uid: () => number) {
	const s = usePrefix();
	return computed(() => `${s}user/head/${uid()}`);
}
