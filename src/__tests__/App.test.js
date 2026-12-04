import { describe, it, expect, beforeEach } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import App from "@/App.vue";
import router from "@/router";
import { useMobileMenu } from "@/composables/useMobileMenu";

/**
 * Mounts the App shell exactly as `main.js` does: the router plugin is
 * installed and the app mounts before the initial navigation resolves, so
 * the route announcer first sees the unresolved START_LOCATION.
 */
const mountApp = () => {
  const localRouter = createRouter({
    history: createMemoryHistory(),
    routes: router.getRoutes(),
  });
  localRouter.push("/");
  const wrapper = mount(App, {
    attachTo: document.body,
    global: {
      plugins: [localRouter],
    },
  });
  return { wrapper, router: localRouter };
};

const liveRegion = (wrapper) => wrapper.find('[aria-live="polite"]');

describe("App", () => {
  beforeEach(() => {
    // The menu state is shared module state; reset it between tests.
    useMobileMenu().isMobileMenuOpen.value = false;
  });

  it("announces the home route and syncs the title after the initial navigation", async () => {
    const { wrapper, router: localRouter } = mountApp();

    await localRouter.isReady();
    await flushPromises();

    expect(liveRegion(wrapper).text()).toBe("Home page loaded");
    expect(document.title).toBe("Garret Patten");
  });

  it("announces and retitles after client-side navigation", async () => {
    const { wrapper, router: localRouter } = mountApp();

    await localRouter.isReady();
    await flushPromises();
    expect(liveRegion(wrapper).text()).toBe("Home page loaded");

    await localRouter.push("/about");
    await flushPromises();

    expect(liveRegion(wrapper).text()).toBe("About page loaded");
    expect(document.title).toBe("About — Garret Patten");
  });

  it("marks the main content and footer inert while the mobile menu is open", async () => {
    const { wrapper, router: localRouter } = mountApp();
    await localRouter.isReady();
    await flushPromises();

    await wrapper.find('button[aria-label="Open menu"]').trigger("click");
    await wrapper.vm.$nextTick();

    expect(wrapper.find("#main-content").element.hasAttribute("inert")).toBe(
      true,
    );
    expect(wrapper.find("footer").element.hasAttribute("inert")).toBe(true);

    await wrapper.find('button[aria-label="Close menu"]').trigger("click");
    await wrapper.vm.$nextTick();

    expect(wrapper.find("#main-content").element.hasAttribute("inert")).toBe(
      false,
    );
    expect(wrapper.find("footer").element.hasAttribute("inert")).toBe(false);
  });
});
