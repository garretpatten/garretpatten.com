import { ref, watch } from "vue";
import { useRoute } from "vue-router";

/**
 * Keeps the document title in sync with the route and announces page loads
 * through an aria-live region. Focus management for view changes lives in
 * App.vue, which restores focus when the incoming view has settled.
 */
export function useRouteAnnouncer() {
  const route = useRoute();
  const announcement = ref("");

  watch(
    () => route.meta?.title ?? route.name,
    (pageTitle) => {
      // The immediate tick fires before the router resolves its first
      // navigation, when `name` and `meta` are still undefined
      // (START_LOCATION). Skip that tick and announce once a real route
      // identity resolves: landing on `/` must say "Home page loaded",
      // not "Page page loaded".
      if (pageTitle === undefined) {
        return;
      }

      document.title =
        route.path === "/" ? "Garret Patten" : `${pageTitle} — Garret Patten`;
      announcement.value = `${pageTitle} page loaded`;
    },
    { immediate: true },
  );

  return { announcement };
}
