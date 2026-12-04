/**
 * 预约的入口。全站的 Book 按钮都调用 useBooking().open(...)：
 *   1. 访客在治疗页首屏的下拉里选过项目 → 先弹购物车（BookCart），让他确认要预约哪些；
 *   2. 没选过任何项目 → 直接进预约系统（Boulevard 浮层，第一屏就是"一个人还是多个人"）。
 * 购物车和站内预约抽屉都在 app.vue 里挂一次（BookCart、BookDrawer）。
 *
 * 预选：`preset` 是契约里的 bookPreset（"consultation" | "aura-prime" | 治疗 slug）；`text` 是已经选好的项目名（治疗页首屏的下拉）。
 */
export interface BookRequest {
  preset?: string | null;
  text?: string | null;
  /** 已选项目所属治疗的 slug（治疗页首屏的下拉用），线索里记录意向治疗 */
  slug?: string | null;
  /** 治疗页首屏的下拉点 Continue：把选中的项目放进购物车 */
  addToCart?: boolean;
}

/**
 * 上线开关：true = 全站 Book 按钮打开 Boulevard 预约浮层（脚本在 nuxt.config.ts 的 head 里加载）；
 * false = 沿用站内的预约抽屉（收集线索）。Boulevard 脚本没加载好时也会退回抽屉，不会点了没反应。
 * CMS-TODO(booking): 预选项目（preset/text）目前传不进 Boulevard，只打开浮层；购物车里选好的项目只是给访客确认用，
 * 进了 Boulevard 还要再选一次。需要时再对接 Boulevard 的服务编号。
 */
const BOULEVARD_LIVE = true;

export function useBooking() {
  const state = useState<{ open: boolean; request: BookRequest; nonce: number }>("booking", () => ({ open: false, request: {}, nonce: 0 }));
  const cart = useBookingCart();

  /** 真正打开预约系统：Boulevard 浮层；没加载好时退回站内预约抽屉 */
  function openBoulevard(request: BookRequest = {}) {
    const blvd = import.meta.client ? (window as unknown as { blvd?: { openBookingWidget?: () => unknown } }).blvd : undefined;
    if (BOULEVARD_LIVE && typeof blvd?.openBookingWidget === "function") {
      blvd.openBookingWidget();
      return;
    }
    state.value = { open: true, request, nonce: state.value.nonce + 1 };
  }

  return {
    state,
    open(request: BookRequest = {}) {
      if (request.addToCart && request.text) cart.add(request.text, request.slug ?? null);
      // 选过项目：先看购物车；没选任何项目：直接去预约系统
      if (cart.items.value.length) {
        cart.open.value = true;
        return;
      }
      openBoulevard(request);
    },
    openBoulevard,
    close() {
      state.value = { ...state.value, open: false };
    }
  };
}
