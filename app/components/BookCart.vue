<template>
  <div>
    <div class="bkc-scrim" :class="{ on: cart.open.value }" @click="close" />
    <div
      class="bkc"
      :class="{ on: cart.open.value }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bkcTitle"
      :aria-hidden="cart.open.value ? 'false' : 'true'"
      :inert="!cart.open.value"
    >
      <button class="bkc-x" type="button" :aria-label="tx('Close')" @click="close">×</button>
      <!-- CMS-TODO(booking-cart): 购物车弹窗里的文案（标题、说明、按钮），需要时再迁进 CMS -->
      <p class="bkc-eyebrow">{{ tx("Your appointment") }}</p>
      <h2 id="bkcTitle" class="bkc-title">{{ tx("Your") }} <em>{{ tx("selection") }}</em></h2>
      <p class="bkc-lead">{{ tx("Here is what you chose. Next, you will pick who the visit is for, then these services and a time.") }}</p>

      <ul v-if="cart.items.value.length" class="bkc-list">
        <li v-for="item in cart.items.value" :key="item.key" :class="{ off: !item.on }">
          <label>
            <input type="checkbox" :checked="item.on" @change="cart.toggle(item.key)" />
            <span class="bkc-box" aria-hidden="true" />
            <span class="bkc-name">{{ item.text }}</span>
          </label>
          <button class="bkc-rm" type="button" :aria-label="`${tx('Remove')} ${item.text}`" @click="cart.remove(item.key)">×</button>
        </li>
      </ul>
      <p v-else class="bkc-empty">{{ tx("Nothing selected yet. You can still continue and choose in the next step.") }}</p>

      <div class="bkc-actions">
        <button ref="primary" class="bkc-btn" type="button" @click="next">{{ tx("Continue to booking") }}</button>
        <button class="bkc-link" type="button" @click="close">{{ tx("Add more treatments") }}</button>
        <button v-if="cart.items.value.length" class="bkc-link bkc-clear" type="button" @click="cart.clear">{{ tx("Clear all") }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import "~/assets/css/book-cart.css";

const { tx } = useTx();
const cart = useBookingCart();
const book = useBooking();
const primary = ref<HTMLButtonElement>();

function close() {
  cart.open.value = false;
}
/** 继续：关掉购物车，打开预约系统（第一屏是一个人还是多个人） */
function next() {
  close();
  book.openBoulevard();
}

// 打开时锁住页面滚动，并把焦点放到主按钮上
watch(cart.open, async isOpen => {
  if (!import.meta.client) return;
  document.documentElement.classList.toggle("bkc-lock", isOpen);
  if (isOpen) {
    await nextTick();
    primary.value?.focus();
  }
});

onMounted(() => {
  cart.load();
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape" && cart.open.value) close();
  };
  document.addEventListener("keydown", onKey);
  onBeforeUnmount(() => document.removeEventListener("keydown", onKey));
});
</script>
