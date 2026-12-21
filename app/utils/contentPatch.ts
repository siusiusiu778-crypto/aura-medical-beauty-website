/**
 * 内容补丁（临时）。CMS-TODO(content-patch)
 *
 * 为什么有这个文件：下面这些改动本来应该在 CMS 里做，暂时没有 CMS 权限，
 * 所以先在前端读到接口数据后统一改一遍：
 *   1. 页脚电话、邮箱
 *   2. 删掉 Wellness：导航分类 "Wellness & Longevity"、治疗 NAD+ IV Drip 和 EXOMIND™，
 *      以及首页、About、Membership、预约菜单、目标页里相关的文字和卡片
 *   3. Membership 里的 Wellness Credits
 *   4. 目标页 "Body & Wellness" 改名 "Body"
 *   5. Sculptra®、RADIESSE® 单独成导航分组 "Collagen Stimulators"
 *   6. Facial Blueprint 并进 About 页：导航里不再单列，入口是 About 页的横幅（页面本身 /facial-blueprint 仍可访问）
 *   7. 营业时间：周二、五、六 11am–7pm，注射日只有周二 11am–7pm（页脚和 Membership 的 Talk to us 弹窗）
 *   8. Membership 的 Talk to us 弹窗里的电话、邮箱（同页脚）
 *   9. Gold Skin Analysis 详情页：产品介绍里点明检测用的是 AURA 检测仪（AURA Skin Analyzer）及它读取的六项
 *  10. 导航 Membership 下拉里的 "AURA Prime" 改成 "All Memberships"（这个页面现在是 Prime + 四档预充值的总览）
 * 对应的 CMS 修改清单见仓库外的《AURA网站CMS修改清单》。
 *
 * 约定（让它将来不碍事）：
 *  - 文字替换都是"和旧文字完全一致才替换"：CMS 里改成新文字后，这里自动不再生效。
 *  - 页脚电话邮箱只在 CMS 里还是占位（带方括号或为空）时才覆盖。
 *  - 删除类的改动（导航分类、治疗、卡片、FAQ）按键或标题匹配，CMS 里删掉后就匹配不到了。
 *  - 只处理公开的读取接口；CMS 编辑预览（/preview/*）和写入接口不受影响，
 *    所以编辑器里看到的仍是 CMS 里的原样。
 *  - 出任何错都原样返回接口数据，不影响页面。
 * CMS 全部改完后：删掉本文件，以及 useApi.ts 里对它的两处调用即可。
 */

// 接口数据结构很多、都是嵌套的内容树，这里用 any 按路径读写
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Obj = Record<string, any>;

/** 被"下线"的治疗：导航、搜索、目标页、相关推荐里不再出现，治疗页本身返回 404 */
const HIDDEN_TREATMENTS = new Set(["nad-iv", "exomind"]);
const COLLAGEN_TREATMENTS = ["sculptra", "radiesse"];
const COLLAGEN_GROUP = "Collagen Stimulators";

const isObj = (value: unknown): value is Obj => !!value && typeof value === "object" && !Array.isArray(value);
const hidden = (slug: unknown) => typeof slug === "string" && HIDDEN_TREATMENTS.has(slug);

/** 按路径取值（路径里的数字就是数组下标） */
function dig(root: unknown, path: string): any {
  let current: any = root;
  for (const key of path.split(".")) {
    if (current === null || current === undefined) return undefined;
    current = current[key];
  }
  return current;
}

/** 英文文字：和旧文字完全一致才替换 */
function swapEn(root: unknown, path: string, from: string, to: string) {
  const leaf = dig(root, path);
  if (isObj(leaf) && leaf.en === from) leaf.en = to;
}

/** 英文文字：包含某一段旧文字时，只替换这一段 */
function replaceEn(root: unknown, path: string, from: string, to: string) {
  const leaf = dig(root, path);
  if (isObj(leaf) && typeof leaf.en === "string" && leaf.en.includes(from)) leaf.en = leaf.en.replace(from, to);
}

/** 数组里按条件去掉一些项（数组不存在就什么都不做） */
function dropWhere(root: unknown, path: string, test: (item: any) => boolean) {
  const parent = dig(root, path.split(".").slice(0, -1).join("."));
  const key = path.split(".").pop() as string;
  if (isObj(parent) && Array.isArray(parent[key])) parent[key] = parent[key].filter((item: any) => !test(item));
}

/** 这个读取接口要不要直接当作"不存在"（已下线的治疗页） */
export function isHiddenPath(path: string): boolean {
  const match = /^\/treatments\/([^/?#]+)/.exec(path);
  return !!match && hidden(match[1]);
}

/** 公开读取接口返回的数据，统一过一遍补丁 */
export function patchResponse(path: string, data: unknown): unknown {
  try {
    if (path === "/nav" && isObj(data)) return patchNav(data);
    if (path === "/treatments" && Array.isArray(data)) return patchTreatmentList(data);
    if (path.startsWith("/treatments/") && isObj(data)) return patchTreatment(path.slice("/treatments/".length), data);
    if (path.startsWith("/goals/") && isObj(data)) return patchGoal(path.slice("/goals/".length), data);
    if (path.startsWith("/pages/") && isObj(data)) return patchPage(path.slice("/pages/".length), data);
  } catch {
    // 补丁出错不能影响页面：原样返回
  }
  return data;
}

/* ---------------------------------------------------------------- 导航 */

function patchNav(data: Obj): Obj {
  if (!Array.isArray(data.categories)) return data;
  // wellness：整个分类不要了；blueprint：Facial Blueprint 并进 About 页，导航里不再单列（入口是 About 页的横幅）
  data.categories = data.categories.filter((cat: Obj) => cat.key !== "wellness" && cat.key !== "blueprint");
  for (const cat of data.categories as Obj[]) {
    if (!Array.isArray(cat.groups)) continue;
    for (const group of cat.groups as Obj[]) {
      if (Array.isArray(group.treatments)) group.treatments = group.treatments.filter((t: Obj) => !hidden(t.slug));
    }
    if (cat.key === "injectables") splitCollagenGroup(cat);
  }
  return data;
}

/** Sculptra®、RADIESSE® 从 Dermal Fillers 分组里拿出来，放进紧跟其后的新分组 */
function splitCollagenGroup(cat: Obj) {
  const groups = cat.groups as Obj[];
  if (groups.some(group => group?.name?.en === COLLAGEN_GROUP)) return;
  const fillers = groups.find(group => group?.name?.en === "Dermal Fillers");
  if (!fillers || !Array.isArray(fillers.treatments)) return;
  const moved = fillers.treatments.filter((t: Obj) => COLLAGEN_TREATMENTS.includes(t.slug));
  if (!moved.length) return;
  fillers.treatments = fillers.treatments.filter((t: Obj) => !COLLAGEN_TREATMENTS.includes(t.slug));
  groups.splice(groups.indexOf(fillers) + 1, 0, { name: { en: COLLAGEN_GROUP, zh: "" }, treatments: moved });
}

/* ---------------------------------------------------------------- 治疗 */

function patchTreatmentList(list: Obj[]): Obj[] {
  const kept = list.filter(item => !hidden(item.slug));
  for (const item of kept) {
    if (COLLAGEN_TREATMENTS.includes(item.slug) && item.group?.en === "Dermal Fillers") item.group = { en: COLLAGEN_GROUP, zh: "" };
  }
  return kept;
}

function patchTreatment(slug: string, data: Obj): Obj {
  if (Array.isArray(data.related)) data.related = data.related.filter((item: Obj) => !hidden(item.slug));
  if (COLLAGEN_TREATMENTS.includes(slug)) {
    if (data.group?.en === "Dermal Fillers") data.group = { en: COLLAGEN_GROUP, zh: "" };
    swapEn(data, "content.hero.kicker", "Injectables · Collagen Builders", `Injectables · ${COLLAGEN_GROUP}`);
  }
  if (slug === "gold-skin-analysis") patchSkinAnalysis(data);
  return data;
}

/**
 * Gold Skin Analysis 详情页：产品介绍的地方点明检测用的是 AURA 检测仪（AURA Skin Analyzer），以及它读取哪些指标。
 * 只在原有文案上加上设备名、改小标题，没有新增任何功效或参数；
 * 设备的具体参数、功能要是有更多说明，补充后改这里（或直接在 CMS 里写）。
 */
function patchSkinAnalysis(data: Obj) {
  // 产品介绍（How it works）：眉题、标题、第一段里点出设备名
  swapEn(data, "content.how.eyebrow", "How it works", "The AURA skin analyzer");
  swapEn(data, "content.how.title", "Know your skin <em>first</em>", "Meet the AURA <em>skin analyzer</em>");
  replaceEn(data, "content.how.intro", "A medical-grade imaging system photographs your skin", "The AURA skin analyzer, our medical-grade imaging system, photographs your skin");
  // 它读取的六项（原来的 What we look at）
  swapEn(data, "content.grid.eyebrow", "What we look at", "What the analyzer reads");
  swapEn(data, "content.grid.title", "Six things your skin <em>tells us</em>", "Six things the AURA analyzer <em>reads</em>");
  // 到店流程里拍照这一步
  replaceEn(data, "content.tech.steps.0.text", "We cleanse your skin and take a set of images", "We cleanse your skin, then the AURA analyzer takes a set of images");
}

/* ---------------------------------------------------------------- 目标页 */

function patchGoal(slug: string, data: Obj): Obj {
  if (Array.isArray(data.treatments)) data.treatments = data.treatments.filter((item: Obj) => !hidden(item.slug));

  if (slug === "body-wellness") {
    swapEn(data, "name", "Body & Wellness", "Body");
    swapEn(data, "content.hero.title", "Body <em>&amp; Wellness</em>", "Body");
    dropWhere(data, "content.items", item => hidden(item?.treatment));
    // 只剩一个分组时筛选条没有意义：清空分组，条目回到"全部"
    if (Array.isArray(dig(data, "content.groups")) && data.content.groups.some((group: Obj) => group?.key === "wellness")) {
      data.content.groups = [];
      if (Array.isArray(data.content.items)) for (const item of data.content.items as Obj[]) item.group = null;
    }
    swapEn(data, "seo.title", "Body & Wellness in NYC | AURA Institute", "Body in NYC | AURA Institute");
    swapEn(
      data,
      "seo.description",
      "Body contouring and wellness treatments at AURA Institute: body sculpting, Trap Tox, NAD+ and EXOMIND. Book a complimentary consultation.",
      "Body contouring treatments at AURA Institute: body sculpting, Trap Tox and more. Book a complimentary consultation."
    );
  }

  if (slug === "facial-balancing") {
    const groups = dig(data, "content.groups");
    if (Array.isArray(groups)) for (const group of groups) swapEn(group, "label", "Collagen Builders", COLLAGEN_GROUP);
  }
  return data;
}

/* ---------------------------------------------------------------- 页面 */

function patchPage(key: string, data: Obj): Obj {
  if (key === "site") patchSite(data);
  else if (key === "home") patchHome(data);
  else if (key === "about") patchAbout(data);
  else if (key === "membership") patchMembership(data);
  return data;
}

/** 页脚联系方式：CMS 里还是占位（空或带方括号）时才覆盖 */
function fillContact(item: unknown, label: string, href: string) {
  if (!isObj(item)) return;
  const current = typeof item.label?.en === "string" ? item.label.en : "";
  if (current && !/[[\]]/.test(current)) return;
  item.show = true;
  item.label = { ...(isObj(item.label) ? item.label : {}), en: label };
  item.href = href;
}

function patchSite(data: Obj) {
  const contact = dig(data, "content.footer.contact");
  if (isObj(contact)) {
    fillContact(contact.phone, "(646) 593-1785", "tel:+16465931785");
    fillContact(contact.email, "info@aurainstitute.com", "mailto:info@aurainstitute.com");
  }
  // 营业时间：只在 CMS 里还是原来的三行时才替换
  const hours = dig(data, "content.footer.hours");
  if (isObj(hours) && Array.isArray(hours.lines) && hours.lines[0]?.en === "Monday – Friday · 9 am – 8 pm") {
    hours.lines = [
      { en: "Tuesday, Friday, Saturday · 11 am – 7 pm", zh: "" },
      { en: "Injection day: Tuesday only · 11 am – 7 pm", zh: "" }
    ];
  }
  // 导航 Membership 下拉：落地页现在是五档会员总览，入口不能只叫 AURA Prime
  swapEn(data, "content.nav.dropdowns.membership.0.label", "AURA Prime", "All Memberships");
  const menu = dig(data, "content.booking.menu");
  if (Array.isArray(menu)) {
    for (const entry of menu) {
      if (!isObj(entry)) continue;
      if (entry.title?.en === "Body & Wellness") entry.title.en = "Body";
      if (Array.isArray(entry.items)) entry.items = entry.items.filter((item: Obj) => !hidden(item?.treatmentSlug));
    }
  }
}

function patchHome(data: Obj) {
  swapEn(
    data,
    "content.hero.lede",
    "Medical aesthetics and wellness at Rockefeller Center. Refined results, never overdone.",
    "Medical aesthetics at Rockefeller Center. Refined results, never overdone."
  );
  replaceEn(data, "content.about.text", "A medical aesthetics and wellness clinic", "A medical aesthetics clinic");
  const results = dig(data, "content.results.items");
  if (Array.isArray(results)) {
    for (const item of results) {
      if (!isObj(item)) continue;
      if (item.name?.en === "Body & Wellness") item.name.en = "Body";
      if (Array.isArray(item.bullets)) item.bullets = item.bullets.filter((b: Obj) => !["NAD+ IV Drip", "EXOMIND™"].includes(b?.en));
    }
  }
  dropWhere(data, "content.stars.items", item => hidden(item?.treatment));
}

function patchAbout(data: Obj) {
  swapEn(data, "content.hero.lede", "A medical aesthetics and wellness clinic at Rockefeller Center, New York.", "A medical aesthetics clinic at Rockefeller Center, New York.");
  replaceEn(data, "content.intro.text", "medical aesthetics and wellness clinic", "medical aesthetics clinic");
  replaceEn(data, "content.intro.text", "skin treatments, body contouring and <em>wellness care</em>", "skin treatments and body contouring");
  replaceEn(data, "content.who.text", "advanced technology, precise injectables and wellness care together", "advanced technology and precise injectables together");
  dropWhere(data, "content.standards.items", item => item?.title?.en === "Beauty and wellness, together");
  swapEn(data, "content.technology.table.rows.1.0", "EMFACE®, Exion™, EXOMIND™", "EMFACE®, Exion™");
  swapEn(
    data,
    "seo.description",
    "AURA Institute is a medical aesthetics and wellness clinic at Rockefeller Center, New York. Injectables, skin tightening, skin treatments, body contouring and wellness care, planned around your own features.",
    "AURA Institute is a medical aesthetics clinic at Rockefeller Center, New York. Injectables, skin tightening, skin treatments and body contouring, planned around your own features."
  );
}

function patchMembership(data: Obj) {
  swapEn(data, "content.hero.kicker", "Membership · Skin & wellness", "Membership · Skin");
  swapEn(
    data,
    "content.hero.lede",
    "A facial every month, a seasonal BBL™ or Rejuran® treatment every quarter, and Wellness Credits toward NAD+.",
    "A facial every month and a seasonal BBL™ or Rejuran® treatment every quarter."
  );
  // "Talk to us" 弹窗：电话、邮箱、营业时间（CMS 里还是原样时才替换）
  swapEn(data, "content.talkDialog.rows.0.html", "<a href=\"tel:+1212\">(212) [XXX-XXXX]</a>", '<a href="tel:+16465931785">(646) 593-1785</a>');
  swapEn(data, "content.talkDialog.rows.1.html", "<a href=\"mailto:hello@aurainstitute.com\">hello@[aurainstitute].com</a>", '<a href="mailto:info@aurainstitute.com">info@aurainstitute.com</a>');
  swapEn(data, "content.talkDialog.rows.3.html", "Mon – Fri · 9 am – 8 pm<br>Sat · 10 am – 6 pm", "Tue, Fri, Sat · 11 am – 7 pm<br>Injection day: Tue only · 11 am – 7 pm");
  dropWhere(data, "content.hero.chips", item => item?.en === "Wellness Credits");
  swapEn(
    data,
    "content.included.intro",
    "Everything you need to keep your skin consistent, from monthly care to seasonal resets, with credits that add up toward wellness.",
    "Everything you need to keep your skin consistent, from monthly care to seasonal resets."
  );
  dropWhere(data, "content.included.cards", item => item?.title?.en === "50 Wellness Credits");
  dropWhere(data, "content.faq.items", item => item?.q?.en === "Do Wellness Credits expire?");
  const faq = dig(data, "content.faq.items");
  if (Array.isArray(faq)) for (const item of faq) replaceEn(item, "a", "<li>Wellness Credits keep adding up.</li>", "");
  swapEn(
    data,
    "seo.description",
    "AURA Prime at Rockefeller Center: $299/month for a monthly facial, a quarterly BBL™ Photofacial or Rejuran® treatment, and Wellness Credits toward NAD+.",
    "AURA Prime at Rockefeller Center: $299/month for a monthly facial and a quarterly BBL™ Photofacial or Rejuran® treatment."
  );
}
