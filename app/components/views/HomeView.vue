<template>
  <main id="top">
    <!-- 1 · 首屏 -->
    <section v-if="on('hero')" class="hero" :aria-label="c('hero.eyebrow')">
      <img class="hbg" :src="img('hero.images.0')" alt="" fetchpriority="high" aria-hidden="true" :style="{ objectPosition: focus('hero.images.0') }" />
      <img v-if="img('hero.images.1')" class="hbg alt" :src="img('hero.images.1')" alt="" aria-hidden="true" :style="{ objectPosition: focus('hero.images.1') }" />
      <div class="veil" aria-hidden="true" />
      <div class="center">
        <p class="eyebrow">{{ c("hero.eyebrow") }}</p>
        <h1 :aria-label="plainText(ch('hero.title'))" v-html="heroTitle" />
        <p>{{ c("hero.lede") }}</p>
        <button class="btn" type="button" @click="book.open()">{{ c("hero.cta.label") }}</button>
      </div>
    </section>

    <!-- 页面顺序（桌面和手机一致）：首屏 → 主推器械 → Most loved（主推项目）→ Find your treatment → Membership → About → 到店流程。
         从器械或项目点进治疗页后，治疗页底部的 “Keep exploring” 按同样的顺序引导（Find your treatment → Membership → About → Experience）。
         This season 在桌面和手机都不显示（CMS 里的内容保留，见 home.extra.css）。 -->

    <!-- 1 · 主推器械（桌面四列、手机 2×2）：海菲秀 MD Elite、热玛吉 FLX、EMFACE、BBL（Sciton JOULE X）。点卡片进对应治疗页。
         CMS-TODO(home-devices): 眉题 “Signature technology”、标题 “Our signature devices”、四台器械的选择和顺序（DEVICE_SLUGS）写死：
         HydraFacial®（海菲秀）、Thermage® FLX（热玛吉）、EMFACE®、BBL™ Photofacial；
         四张器械实物图写死（DEVICE_OVERRIDES，app/assets/img/home/device-*.webp（已抠掉背景，透明底）），海菲秀和 BBL 的显示名称也写死（对应具体机型）；
         其余名称和一句话沿用 CMS 首页 Most loved / 治疗卡片 -->
    <section v-if="deviceCards.length" id="devices" class="devs gut" aria-labelledby="devsT">
      <div class="devs-in">
        <div class="shead">
          <p class="label rv">Signature technology</p>
          <h2 id="devsT" class="rv" style="--d: 0.08s">Our signature <em>devices</em></h2>
        </div>
        <div ref="devGridEl" class="devgrid">
          <NuxtLink v-for="(d, i) in deviceCards" :key="d.slug" class="dev rv" :style="{ '--d': `${(i * 0.1).toFixed(1)}s` }" :to="treatmentPath(d.slug)">
            <span class="ph">
              <img v-if="d.image" :src="d.image" :alt="d.alt" loading="lazy" :style="{ objectPosition: d.focus }" />
            </span>
            <span class="no">{{ String(i + 1).padStart(2, "0") }}</span>
            <h3>{{ d.name }}</h3>
            <p class="effect">{{ d.effect }}</p>
          </NuxtLink>
        </div>
        <!-- 手机左右滑动时的分页小圆点（桌面隐藏） -->
        <div class="devdots" aria-hidden="true">
          <i v-for="(d, i) in deviceCards" :key="d.slug" :class="{ on: i === devIndex }" />
        </div>
      </div>
    </section>

    <!-- 2 · 最受欢迎 = 主推项目（三个：EMFACE、PRF/PRP、RADIESSE；多于四个时桌面端会固定住、随滚动横向移动）
         CMS-TODO(home-stars): 主推项目的选择和顺序（STAR_SLUGS）写死；
         CMS 首页里已有的项目沿用 CMS 的名称、一句话和图片，CMS 里没有的两项（PRF/PRP、RADIESSE）名称和一句话写死、图片读治疗卡片 -->
    <section v-if="on('stars')" id="stars" ref="starsEl" class="stars" :class="{ few: starCards.length < 4 }" :aria-label="c('stars.title')">
      <div class="pin">
        <div class="shead gut">
          <p class="label rv">{{ c("stars.label") }}</p>
          <h2 class="rv" style="--d: 0.08s" v-html="ch('stars.title')" />
        </div>
        <div class="sview gut">
          <div class="wrap2">
            <div id="starTrack" ref="trackEl" class="track">
              <NuxtLink v-for="(card, i) in starCards" :key="card.slug" class="star rv" :style="{ '--d': `${(i * 0.1).toFixed(1)}s` }" :to="treatmentPath(card.slug)">
                <span class="ph"><img :src="card.image" :alt="card.alt" loading="lazy" :style="{ objectPosition: card.focus }" /></span>
                <span class="no">{{ String(i + 1).padStart(2, "0") }}</span>
                <h3>{{ card.name }}</h3>
                <p class="effect">{{ card.effect }}</p>
              </NuxtLink>
            </div>
            <div class="sprog" aria-hidden="true">
              <span>01</span><i><b ref="fillEl" /></i><span>{{ String(starCards.length).padStart(2, "0") }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3 · 按目标找治疗 -->
    <section v-if="on('results')" id="results" class="results">
      <div class="wrap stage">
        <div class="head">
          <div class="t">
            <p class="eyebrow">{{ c("results.eyebrow") }}</p>
            <h2 v-html="ch('results.title')" />
          </div>
        </div>
        <div id="fxGrid" class="fxgrid">
          <NuxtLink
            v-for="i in list('results.items')"
            :key="i"
            class="fx rv"
            :style="{ '--d': `${((i % 3) * 0.1 + Math.floor(i / 3) * 0.08).toFixed(2)}s` }"
            :to="goalPath(raw<string>(`results.items.${i}.goal`) ?? '')"
            :aria-label="`${c(`results.items.${i}.name`)}: see treatments`"
          >
            <img :src="img(`results.items.${i}.image`)" :alt="alt(`results.items.${i}.image`)" :style="{ objectPosition: focus(`results.items.${i}.image`) }" />
            <span class="ttl">{{ c(`results.items.${i}.name`) }}</span>
            <ul class="list" aria-hidden="true">
              <li v-for="b in list(`results.items.${i}.bullets`)" :key="b">{{ c(`results.items.${i}.bullets.${b}`) }}</li>
            </ul>
          </NuxtLink>
        </div>
        <!-- 手机版：按目标找治疗改成手风琴（760px 以下显示，桌面仍是上面的图片网格）。
             点名称或加号展开，一次只展开一个；名称和图片不跳转，下面每个项目是一个按钮，点进对应的治疗页；手机上没有进目标页的入口 -->
        <div class="mgoals mob">
          <div v-for="i in list('results.items')" :key="i" class="mg" :class="{ open: goalOpen === i }">
            <div class="mghd">
              <span class="mgno" aria-hidden="true">{{ String(i + 1).padStart(2, "0") }}</span>
              <button type="button" class="mgname" tabindex="-1" @click="goalOpen = goalOpen === i ? -1 : i">{{ c(`results.items.${i}.name`) }}</button>
              <button
                type="button"
                class="mgpm"
                :aria-expanded="goalOpen === i ? 'true' : 'false'"
                :aria-controls="`mg-${i}`"
                :aria-label="`${goalOpen === i ? 'Hide' : 'Show'} ${c(`results.items.${i}.name`)}`"
                @click="goalOpen = goalOpen === i ? -1 : i"
              >
                <span class="pm" aria-hidden="true" />
              </button>
            </div>
            <div :id="`mg-${i}`" class="mgbody">
              <div class="mgin">
                <span class="mgimg" aria-hidden="true">
                  <img :src="img(`results.items.${i}.image`)" alt="" loading="lazy" :style="{ objectPosition: focus(`results.items.${i}.image`) }" />
                </span>
                <ul class="mglinks">
                  <li v-for="link in goalLinks(i)" :key="link.label">
                    <NuxtLink :to="link.to">{{ link.label }}<span aria-hidden="true">→</span></NuxtLink>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4 · 会员（桌面和手机都显示）。内容读 Membership 页面的首屏（名称、简介、价格、按钮），改那边这里跟着变；
         CMS-TODO(home-prime): 眉题 “Membership” 和四人合照（app/assets/img/home/prime-faces.webp）写死 -->
    <section v-if="prime" id="membership" class="mprime gut" aria-labelledby="mprimeT">
      <div class="mp-in">
        <div class="mpcard">
          <NuxtLink class="mpimg" to="/membership" tabindex="-1" aria-hidden="true">
            <img src="~/assets/img/home/prime-faces.webp" alt="" loading="lazy" />
          </NuxtLink>
          <div class="mpcopy">
            <p class="label">Membership</p>
            <h2 id="mprimeT">
              <NuxtLink to="/membership"><template v-for="i in prime.list('hero.titleLines')" :key="i"><template v-if="i">{{ " " }}</template><span v-html="prime.ch(`hero.titleLines.${i}`)" /></template></NuxtLink>
            </h2>
            <p class="mpline" v-html="prime.ch('hero.tagline')" />
            <p class="mpprice"><b>{{ prime.c("hero.price.amount") }}</b> {{ prime.c("hero.price.unit") }}</p>
          </div>
        </div>
        <button class="btn btn-solid btn-lg mpjoin" type="button" @click="book.open({ preset: prime.raw<string>('hero.join.bookPreset') })">{{ prime.c("hero.join.label") }}</button>
      </div>
    </section>

    <!-- 本季专题：按现在的页面设计不再显示（CSS 里 display:none），CMS 里的 season 内容原样保留；要恢复删掉 home.extra.css 里对应一条即可 -->
    <section v-if="on('season')" id="season" class="promo-sec gut" :aria-label="c('season.label')">
      <div class="promo-in">
        <div class="ph promo-img rv-img">
          <span class="badge">{{ c("season.badge") }}</span>
          <img :src="img('season.image')" :alt="alt('season.image')" :style="{ objectPosition: focus('season.image') }" />
        </div>
        <div class="promo-copy">
          <p class="label rv">{{ c("season.label") }}</p>
          <h2 class="rv" style="--d: 0.08s" v-html="ch('season.title')" />
          <div class="promo-main rv" style="--d: 0.16s">
            <b>{{ c("season.main.title") }}</b><span>{{ c("season.main.text") }}</span>
          </div>
          <ul class="olist rv" style="--d: 0.24s">
            <li v-for="i in list('season.facts')" :key="i">{{ c(`season.facts.${i}.value`) }}<small>{{ c(`season.facts.${i}.label`) }}</small></li>
          </ul>
          <p v-if="c('season.note')" class="note rv" style="--d: 0.28s; margin: 0; color: var(--muted); font-size: 13px">{{ c("season.note") }}</p>
          <div class="promo-cta rv" style="--d: 0.32s">
            <button class="btn btn-solid btn-lg" type="button" @click="book.open()">{{ c("season.cta.label") }}</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 5 · 关于 -->
    <section v-if="on('about')" id="about" class="about3" :aria-label="c('about.label')">
      <div class="asplit">
        <div class="ph aimg rv-img"><img :src="img('about.image')" :alt="alt('about.image')" :style="{ objectPosition: focus('about.image') }" /></div>
        <div class="acopy">
          <p class="label rv">{{ c("about.label") }}</p>
          <h2 class="big" :aria-label="plainText(ch('about.title'))">
            <span v-for="(line, i) in splitLines(ch('about.title'))" :key="i" class="ln"><i :style="i ? { '--d': `${(i * 0.12).toFixed(2)}s` } : undefined" v-html="line" /></span>
          </h2>
          <p class="rv" style="--d: 0.2s">{{ c("about.text") }}</p>
          <NuxtLink v-if="raw('about.link.path')" class="tlink rv" style="--d: 0.28s" :to="raw<string>('about.link.path')!">
            {{ c("about.link.label") }}<svg viewBox="0 0 30 10" aria-hidden="true"><path d="M0 5h28M24 1l4 4-4 4" fill="none" stroke="currentColor" /></svg>
          </NuxtLink>
        </div>
      </div>
      <div class="values" :aria-label="values.join(', ')">
        <div class="vtrack" aria-hidden="true">
          <template v-for="rep in 2" :key="rep">
            <template v-for="(v, k) in values" :key="k">
              <span><em v-if="k % 2">{{ v }}</em><template v-else>{{ v }}</template></span><i />
            </template>
          </template>
        </div>
      </div>
    </section>

    <!-- 6 · 到店流程 -->
    <section v-if="on('experience')" id="experience" class="journey gut" :aria-label="c('experience.title')">
      <div class="jin">
        <div class="head">
          <p class="label rv">{{ c("experience.label") }}</p>
          <h2 class="rv" style="--d: 0.08s" v-html="ch('experience.title')" />
        </div>
        <ol id="j4" ref="stepsEl" class="j4 rv" style="--d: 0.16s">
          <li v-for="i in list('experience.steps')" :key="i" tabindex="0" :class="{ on: activeStep === i, mopen: stepOpen === i }" @mouseenter="holdStep(i)" @focus="holdStep(i)">
            <span class="k">{{ String(i + 1).padStart(2, "0") }}</span>
            <h3>{{ c(`experience.steps.${i}.title`) }}</h3>
            <!-- 手机版：每步右边一个加号，点开才显示说明（桌面不显示这个按钮，说明一直显示） -->
            <button
              type="button"
              class="jpm"
              :aria-expanded="stepOpen === i ? 'true' : 'false'"
              :aria-controls="`jstep-${i}`"
              :aria-label="`${stepOpen === i ? 'Hide' : 'Show'} ${c(`experience.steps.${i}.title`)}`"
              @click="stepOpen = stepOpen === i ? -1 : i"
            >
              <span class="pm" aria-hidden="true" />
            </button>
            <div :id="`jstep-${i}`" class="jbody">
              <p>{{ c(`experience.steps.${i}.text`) }}</p>
            </div>
          </li>
        </ol>
        <div class="cta rv">
          <button class="btn btn-solid btn-lg" type="button" @click="book.open({ preset: raw<string>('experience.cta.bookPreset') })">{{ c("experience.cta.label") }}</button>
        </div>
      </div>
    </section>

    <!-- 7 · 扫码联系（WeChat / WhatsApp），首页最底部；About 页共用同一个组件 -->
    <ChatQr />
  </main>
</template>

<script setup lang="ts">
import "~/assets/css/pages/home.css";
import "~/assets/css/pages/home.extra.css";

import type { PageContent, TreatmentSummary } from "~~/shared/types/api";
import radiesseStar from "~/assets/img/home/radiesse-star.webp";
import prfStar from "~/assets/img/home/prf-star.jpg";
import deviceHydrafacial from "~/assets/img/home/device-hydrafacial.webp";
import deviceThermage from "~/assets/img/home/device-thermage.webp";
import deviceEmface from "~/assets/img/home/device-emface.webp";
import deviceBblJoule from "~/assets/img/home/device-bbl-joule.webp";

const props = defineProps<{ ctx: Awaited<ReturnType<typeof usePageContent>> }>();
const { c, ch, img, alt, focus, raw, list, on } = props.ctx;
const book = useBooking();
const { bi } = useTx();
// 下面有 await，Nuxt 上下文要在第一个 await 之前取
const api = useApi();
const deps = useContentDeps();

const { data: treatmentList } = await useAsyncData("treatment-list", () => api<TreatmentSummary[]>("/treatments").catch(() => []));
// ---- 主推器械：按顺序取这四个，取不到的就跳过（四个都取不到就不显示这一块）----
// AURA 检测仪 = Gold Skin Analysis，海菲秀 = HydraFacial®，热玛吉 = Thermage® FLX
const DEVICE_SLUGS = ["hydrafacial", "thermage-flx", "emface", "bbl-photofacial"];
// CMS-TODO(home-devices-images): 四台器械的实物图和机型名称（写死，桌面和手机一样）
const DEVICE_OVERRIDES: Record<string, { name?: string; src: string; focus?: string }> = {
  hydrafacial: { name: "HydraFacial MD® Elite", src: deviceHydrafacial, focus: "50% 45%" },
  "thermage-flx": { src: deviceThermage, focus: "50% 50%" },
  emface: { src: deviceEmface, focus: "50% 45%" },
  // 原图是竖图，已补白成正方形，整台机器完整显示
  "bbl-photofacial": { name: "BBL™ · Sciton JOULE® X", src: deviceBblJoule, focus: "50% 50%" }
};
// 手机版：Find your treatment 当前展开的目标、到店流程当前展开的步骤（-1 表示都收起），默认展开第一个
const goalOpen = ref(0);

// CMS-TODO(home-goal-links): 手机版 Find your treatment 展开后，每个项目按钮对应的治疗页（CMS 里这些项目只有文字，没有链接）。
// 一项对应多个治疗时（如 Chin & Jawline）进第一个；"Sculptra® · RADIESSE®" 这种用 · 隔开的拆成两个按钮；
// 找不到对应治疗的项目不显示（手机上不再进目标页）。将来 CMS 里给每个项目加一个 treatment 字段后改成读 CMS。
const GOAL_LINK_SLUGS: Record<string, string> = {
  "Thermage® FLX": "thermage-flx",
  "EMFACE®": "emface",
  "Exion™ Collagen Lift": "exion",
  "Chin & Jawline": "chin-balance",
  "Under-Eye & Temples": "under-eye-hollows",
  "Lips & Nose": "lip-volume",
  "Sculptra®": "sculptra",
  "RADIESSE®": "radiesse",
  "Botox® & Xeomin®": "botox-xeomin",
  "Botox® Brow Lift": "botox-brow-lift",
  "Jaw Slimming": "jaw-slimming",
  "Double Chin": "kybella",
  "Gold Skin Analysis": "gold-skin-analysis",
  "HydraFacial®": "hydrafacial",
  "Gold RF Microneedling": "gold-rf-microneedling",
  "BBL™ Photofacial": "bbl-photofacial",
  "Rejuran®": "rejuran",
  "SKINVIVE™": "skinvive",
  "Neck & Scalp": "neck-hydration",
  "Body Sculpt": "body-sculpt",
  "Trap Tox": "trap-tox"
};
function goalLinks(i: number) {
  return list(`results.items.${i}.bullets`)
    .flatMap(b => bi(raw<{ en?: string; zh?: string }>(`results.items.${i}.bullets.${b}`)).split(" · "))
    .map(label => label.trim())
    .filter(label => GOAL_LINK_SLUGS[label])
    .map(label => ({ label, to: treatmentPath(GOAL_LINK_SLUGS[label]!) }));
}
const stepOpen = ref(0);

// ---- 会员区块：读 Membership 页面内容；取不到就不显示 ----
const { data: primePage } = await useAsyncData("home:prime", () => api<PageContent>("/pages/membership").catch(() => null));
const prime = primePage.value
  ? useContentReader(
      computed(() => (deps.edit.active.value && deps.edit.overrides.value.membership) || primePage.value?.content || {}),
      "membership",
      deps
    )
  : null;

/** 首屏标题：每个词包一层 .w，入场时逐词升起；<em> 里的词包进 em.s（斜体衬线） */
const heroTitle = computed(() => {
  let n = 0;
  return ch("hero.title")
    .split(/(<em>[\s\S]*?<\/em>)/)
    .filter(Boolean)
    .map(part => {
      const em = /^<em>([\s\S]*)<\/em>$/.exec(part);
      const words = (em ? em[1]! : part)
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(word => `<span class="w" style="--i:${n++}"><i>${word}</i></span>`)
        .join(" ");
      return em ? `<em class="s">${words}</em>` : words;
    })
    .join(" ");
});

const values = computed(() => list("about.values").map(i => c(`about.values.${i}`)));

// ---- 最受欢迎：桌面端固定住，随滚动横向移动（移植自原型） ----
// ---- Most loved：主推项目，选择和顺序写死 ----
const STAR_SLUGS = ["emface", "under-eye-brightening", "radiesse"];
/** CMS 首页 Most loved 里没有的两项：名称和一句话（用现有治疗文案概括），图片读治疗卡片 */
const STAR_EXTRA: Record<string, { name: string; effect: string }> = {
  "under-eye-brightening": { name: "PRF / PRP", effect: "Brighter, healthier-looking under-eyes." },
  radiesse: { name: "RADIESSE®", effect: "Structure, and a boost to your own collagen." }
};
// CMS-TODO(home-stars-images): Most loved 里这两项换用的图片（写死，桌面和手机一样），不再用治疗卡片的图
const STAR_IMAGES: Record<string, { src: string; focus: string }> = {
  radiesse: { src: radiesseStar, focus: "38% 45%" },
  "under-eye-brightening": { src: prfStar, focus: "45% 40%" }
};
interface StarCard {
  slug: string;
  name: string;
  effect: string;
  image: string;
  focus?: string;
  alt: string;
}
/** 一张卡片：CMS 首页 Most loved 里有的项目沿用 CMS 的名称、一句话和图片，没有的读治疗卡片（名称、简介、图片） */
function buildCard(slug: string): StarCard | null {
  const hit = list("stars.items")
    .map(i => ({ i, slug: raw<string>(`stars.items.${i}.treatment`) ?? "" }))
    .find(entry => entry.slug === slug);
  if (hit) {
    return {
      slug,
      name: c(`stars.items.${hit.i}.name`),
      effect: c(`stars.items.${hit.i}.effect`),
      image: img(`stars.items.${hit.i}.image`),
      focus: focus(`stars.items.${hit.i}.image`),
      alt: alt(`stars.items.${hit.i}.image`)
    };
  }
  const treatment = treatmentList.value?.find(entry => entry.slug === slug);
  if (!treatment) return null;
  const extra = STAR_EXTRA[slug];
  return {
    slug,
    name: extra?.name ?? bi(treatment.name),
    effect: extra?.effect ?? bi(treatment.summary),
    image: treatment.card?.url ?? "",
    focus: treatment.card?.focus || undefined,
    alt: ""
  };
}
function notNull<T>(value: T | null): value is T {
  return value !== null;
}
const starCards = computed<StarCard[]>(() =>
  STAR_SLUGS.map(buildCard)
    .filter(notNull)
    .map(card => {
      const swap = STAR_IMAGES[card.slug];
      return swap ? { ...card, image: swap.src, focus: swap.focus, alt: "" } : card;
    })
);
const deviceCards = computed<StarCard[]>(() =>
  DEVICE_SLUGS.map(buildCard)
    .filter(notNull)
    .map(card => {
      const o = DEVICE_OVERRIDES[card.slug];
      return o ? { ...card, name: o.name ?? card.name, image: o.src, focus: o.focus, alt: o.name ?? card.name } : card;
    })
);
// 手机端主推器械左右滑动：按滚动位置算当前是第几张，给分页圆点用
const devGridEl = ref<HTMLElement>();
const devIndex = ref(0);
function setupDevSwipe() {
  const el = devGridEl.value;
  if (!el) return () => {};
  const onScroll = () => {
    const first = el.children[0] as HTMLElement | undefined;
    if (!first) return;
    const step = first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    devIndex.value = Math.min(deviceCards.value.length - 1, Math.max(0, Math.round(el.scrollLeft / step)));
  };
  el.addEventListener("scroll", onScroll, { passive: true });
  return () => el.removeEventListener("scroll", onScroll);
}
const starsEl = ref<HTMLElement>();
const trackEl = ref<HTMLElement>();
const fillEl = ref<HTMLElement>();

function setupStars() {
  const sec = starsEl.value;
  const tr = trackEl.value;
  const fill = fillEl.value;
  if (!sec || !tr || !fill) return () => {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mq = matchMedia("(min-width:901px)");
  const SLOW = 2;
  let travel = 0;
  let cur = 0;
  let target = 0;
  let raf = 0;
  const paint = () => {
    tr.style.transform = `translate3d(${-cur}px,0,0)`;
    fill.style.transform = `scaleX(${travel ? Math.max(0.18, cur / travel) : 1})`;
  };
  const step = () => {
    cur += (target - cur) * 0.09;
    if (Math.abs(target - cur) < 0.5) cur = target;
    paint();
    raf = cur !== target ? requestAnimationFrame(step) : 0;
  };
  const update = () => {
    if (!sec.classList.contains("hs")) return;
    target = Math.min(Math.max(-sec.getBoundingClientRect().top, 0) / SLOW, travel);
    if (reduced) {
      cur = target;
      paint();
      return;
    }
    if (!raf) raf = requestAnimationFrame(step);
  };
  const size = () => {
    // 手机，或卡片不多于四个（一屏放得下）时不固定、不横向滚动
    if (!mq.matches || starCards.value.length <= 4) {
      sec.classList.remove("hs");
      sec.style.height = "";
      tr.style.transform = "";
      return;
    }
    sec.classList.add("hs");
    tr.style.transform = "";
    travel = Math.max(0, tr.scrollWidth - (tr.parentElement?.clientWidth ?? 0));
    fill.style.transform = "scaleX(.18)";
    sec.style.height = `${innerHeight + travel * SLOW + Math.round(innerHeight * 0.3)}px`;
    update();
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", size);
  size();
  return () => {
    removeEventListener("scroll", update);
    removeEventListener("resize", size);
    cancelAnimationFrame(raf);
  };
}

// ---- 到店流程：当前步骤的横线走满后交给下一步（移植自原型） ----
const stepsEl = ref<HTMLElement>();
const activeStep = ref(0);
let stepTimer: ReturnType<typeof setInterval> | undefined;
const stopSteps = () => {
  clearInterval(stepTimer);
  stepTimer = undefined;
};
const runSteps = () => {
  stopSteps();
  const count = list("experience.steps").length;
  stepTimer = setInterval(() => (activeStep.value = (activeStep.value + 1) % count), 4200);
};
function holdStep(i: number) {
  stopSteps();
  stepsEl.value?.classList.add("hold");
  activeStep.value = i;
}
function setupSteps() {
  const ol = stepsEl.value;
  if (!ol) return () => {};
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    ol.querySelectorAll("li").forEach(li => li.classList.add("on"));
    return () => {};
  }
  const leave = () => {
    ol.classList.remove("hold");
    runSteps();
  };
  ol.addEventListener("mouseleave", leave);
  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        if (!stepTimer) runSteps();
      } else stopSteps();
    },
    { threshold: 0.4 }
  );
  io.observe(ol);
  return () => {
    ol.removeEventListener("mouseleave", leave);
    io.disconnect();
    stopSteps();
  };
}

onMounted(() => {
  const cleanups = [setupStars(), setupSteps(), setupDevSwipe()];
  onBeforeUnmount(() => cleanups.forEach(fn => fn()));
});
useReveal({ threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
</script>
