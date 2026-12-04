/**
 * 预约"购物车"：访客在治疗页首屏的下拉里选好的项目会先放进来，
 * 点任何 Book 按钮时，有选过的项目就先看这个购物车，再进预约系统（Boulevard）。
 *
 * 存在浏览器本地（localStorage），只在浏览器端读写；服务端渲染时始终是空的。
 * CMS-TODO(booking-cart): 购物车是前端行为，没有 CMS 字段；弹窗里的文案先写死在 BookCart.vue。
 */
export interface CartItem {
  /** 唯一键：治疗 slug + 选项文字 */
  key: string;
  /** 显示的文字，例如 "Thermage® FLX · Eyes (450 shots)" */
  text: string;
  /** 所属治疗的 slug；咨询之类没有对应治疗时为 null */
  slug: string | null;
  /** 这次要不要预约（购物车里可以取消勾选，但先不删除） */
  on: boolean;
}

const STORAGE_KEY = "aura-booking-cart";

export function useBookingCart() {
  const items = useState<CartItem[]>("booking-cart", () => []);
  const open = useState<boolean>("booking-cart-open", () => false);
  const loaded = useState<boolean>("booking-cart-loaded", () => false);

  function save() {
    if (!import.meta.client) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value));
    } catch {
      // 隐私模式或存储已满：购物车只在这一页有效，不影响预约
    }
  }

  /** 浏览器端挂载后调用一次，把上次留下的项目读回来 */
  function load() {
    if (!import.meta.client || loaded.value) return;
    loaded.value = true;
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(parsed)) {
        const merged = [...items.value];
        for (const entry of parsed) {
          if (entry && typeof entry.key === "string" && typeof entry.text === "string" && !merged.some(item => item.key === entry.key)) {
            merged.push({ key: entry.key, text: entry.text, slug: typeof entry.slug === "string" ? entry.slug : null, on: entry.on !== false });
          }
        }
        items.value = merged;
      }
    } catch {
      // 读不出来就当作空购物车
    }
  }

  function add(text: string, slug: string | null = null) {
    const key = `${slug ?? ""}::${text}`;
    const existing = items.value.find(item => item.key === key);
    if (existing) existing.on = true;
    else items.value = [...items.value, { key, text, slug, on: true }];
    save();
  }
  function remove(key: string) {
    items.value = items.value.filter(item => item.key !== key);
    save();
  }
  function toggle(key: string) {
    const item = items.value.find(entry => entry.key === key);
    if (item) item.on = !item.on;
    save();
  }
  function clear() {
    items.value = [];
    save();
  }

  const chosen = computed(() => items.value.filter(item => item.on));

  return { items, open, chosen, load, add, remove, toggle, clear };
}
