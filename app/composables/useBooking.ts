/**
 * 预约抽屉的开关与预选项目。全站的 Book 按钮都调用 useBooking().open(...)，
 * 抽屉本身在 app.vue 里挂一次（BookDrawer）。
 *
 * 预选：`preset` 是契约里的 bookPreset（"consultation" | "aura-prime" | 治疗 slug）；`text` 是已经选好的项目名（治疗页首屏的下拉）。
 */
export interface BookRequest {
  preset?: string | null;
  text?: string | null;
  /** 已选项目所属治疗的 slug（治疗页首屏的下拉用），线索里记录意向治疗 */
  slug?: string | null;
}

/**
 * 上线开关：true = 全站 Book 按钮打开 Boulevard 预约浮层（脚本在 nuxt.config.ts 的 head 里加载）；
 * false = 沿用站内的预约抽屉（收集线索）。Boulevard 脚本没加载好时也会退回抽屉，不会点了没反应。
 * CMS-TODO(booking): 预选项目（preset/text）目前传不进 Boulevard，只打开浮层；需要时再对接。
 */
const BOULEVARD_LIVE = true;

export function useBooking() {
  const state = useState<{ open: boolean; request: BookRequest; nonce: number }>("booking", () => ({ open: false, request: {}, nonce: 0 }));
  return {
    state,
    open(request: BookRequest = {}) {
      const blvd = import.meta.client ? (window as unknown as { blvd?: { openBookingWidget?: () => unknown } }).blvd : undefined;
      if (BOULEVARD_LIVE && typeof blvd?.openBookingWidget === "function") {
        blvd.openBookingWidget();
        return;
      }
      state.value = { open: true, request, nonce: state.value.nonce + 1 };
    },
    close() {
      state.value = { ...state.value, open: false };
    }
  };
}
