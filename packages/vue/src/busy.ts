import { installPress } from '@moni-labs/ui';
import { defineComponent, onBeforeUnmount, onMounted } from 'vue';

/** Goes inside a busy control, for it not to be pressed. A server can draw it: it only runs in the page. */
export const Busy = /* @__PURE__ */ defineComponent({
  name: 'Busy',
  setup() {
    let stop = () => {};
    onMounted(() => {
      stop = installPress();
    });
    onBeforeUnmount(() => stop());
    return () => null;
  },
});
