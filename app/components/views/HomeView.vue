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

    <!-- 手机版专用 · 主推器械（只在 760px 以下显示，桌面不变）
         CMS-TODO(home-devices): 眉题 “Signature technology”、标题 “Our signature devices”、按钮 “Learn more” 和五个主推项目的选择、标签（DEVICE_SLUGS、DEVICE_LABELS）写死；
         名称、简介、图片读治疗数据（/treatments），在 CMS 改治疗卡片即可 -->
    <section v-if="devices.length" class="mdev mob" aria-labelledby="mdevT">
      <p class="label">Signature technology</p>
      <h2 id="mdevT">Our signature <em>devices</em></h2>
      <div class="mdtabs" role="tablist" aria-label="Devices">
        <button
          v-for="(d, i) in devices"
          :id="`mdtab-${i}`"
          :key="d.slug"
          type="button"
          role="tab"
          :aria-selected="devIdx === i ? 'true' : 'false'"
          :aria-controls="`mdpanel-${i}`"
          :tabindex="devIdx === i ? 0 : -1"
          @click="devIdx = i"
          @keydown="onDevKey"
        >
          {{ tabLabel(d) }}
        </button>
      </div>
      <div v-for="(d, i) in devices" v-show="devIdx === i" :id="`mdpanel-${i}`" :key="d.slug" class="mdpanel" role="tabpanel" :aria-labelledby="`mdtab-${i}`">
        <NuxtLink class="mdimg" :to="treatmentPath(d.slug)" tabindex="-1" aria-hidden="true">
          <img v-if="d.card?.url" :src="d.card.url" alt="" loading="lazy" :style="{ objectPosition: d.card.focus || undefined }" />
        </NuxtLink>
        <h3>{{ bi(d.name) }}</h3>
        <p>{{ bi(d.summary) }}</p>
        <NuxtLink class="mdmore" :to="treatmentPath(d.slug)">Learn more <span aria-hidden="true">→</span></NuxtLink>
      </div>
    </section>

    <!-- 新增 · 皮肤检测（手机和桌面都显示）：点图片或 “About skin analysis” 进皮肤检测的介绍页（预约在介绍页里）面诊
         CMS-TODO(home-skin-analysis): 眉题 “Skin analysis”、标题 “Know your skin first”、链接文字写死；
         名称链接、简介、图片读治疗 gold-skin-analysis 的数据（/treatments），在 CMS 改那张治疗卡片即可 -->
    <section v-if="skin" id="skin-analysis" class="skinan gut" aria-labelledby="skinanT">
      <div class="skinan-in">
        <NuxtLink class="skinan-img" :to="treatmentPath(skin.slug)" tabindex="-1" aria-hidden="true">
          <img v-if="skin.card?.url" :src="skin.card.url" alt="" loading="lazy" :style="{ objectPosition: skin.card.focus || undefined }" />
        </NuxtLink>
        <div class="skinan-copy">
          <p class="label">Skin analysis</p>
          <h2 id="skinanT">Know your <em>skin</em> first</h2>
          <p class="skinan-text">{{ bi(skin.summary) }}</p>
          <NuxtLink class="skinan-more" :to="treatmentPath(skin.slug)">About skin analysis <span aria-hidden="true">→</span></NuxtLink>
        </div>
      </div>
    </section>

    <!-- 2 · 按目标找治疗 -->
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
             点加号展开，一次只展开一个；展开后点图片或名称进入目标页 -->
        <div class="mgoals mob">
          <div v-for="i in list('results.items')" :key="i" class="mg" :class="{ open: goalOpen === i }">
            <div class="mghd">
              <span class="mgno" aria-hidden="true">{{ String(i + 1).padStart(2, "0") }}</span>
              <NuxtLink v-if="goalOpen === i" class="mgname" :to="goalPath(raw<string>(`results.items.${i}.goal`) ?? '')">{{ c(`results.items.${i}.name`) }}</NuxtLink>
              <button v-else type="button" class="mgname" tabindex="-1" @click="goalOpen = i">{{ c(`results.items.${i}.name`) }}</button>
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
                <NuxtLink class="mgimg" :to="goalPath(raw<string>(`results.items.${i}.goal`) ?? '')" tabindex="-1" aria-hidden="true">
                  <img :src="img(`results.items.${i}.image`)" alt="" loading="lazy" :style="{ objectPosition: focus(`results.items.${i}.image`) }" />
                </NuxtLink>
                <p class="mgitems">{{ list(`results.items.${i}.bullets`).map(b => c(`results.items.${i}.bullets.${b}`)).join(" · ") }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 手机版专用 · 会员卡片（只在 760px 以下显示）。内容读 Membership 页面的首屏（名称、简介、价格、按钮），改那边这里跟着变；
         CMS-TODO(home-prime): 眉题 “Membership” 和四人合照（app/assets/img/home/prime-faces.webp）写死 -->
    <section v-if="prime" class="mprime mob" aria-labelledby="mprimeT">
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
    </section>

    <!-- 3 · 本季专题 -->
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

    <!-- 4 · 最受欢迎 = 主推项目（桌面端固定住，随滚动横向移动）
         CMS-TODO(home-stars): 主推项目的选择和顺序（STAR_SLUGS）写死：EMFACE、PRF/PRP、RADIESSE、Thermage FLX、Botox & Xeomin、Rejuran；
         CMS 首页里已有的项目沿用 CMS 的名称、一句话和图片，CMS 里没有的两项（PRF/PRP、RADIESSE）名称和一句话写死、图片读治疗卡片 -->
    <section v-if="on('stars')" id="stars" ref="starsEl" class="stars" :aria-label="c('stars.title')">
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
  </main>
</template>

<script setup lang="ts">
import "~/assets/css/pages/home.css";
import "~/assets/css/pages/home.extra.css";

import type { PageContent, TreatmentSummary } from "~~/shared/types/api";

const props = defineProps<{ ctx: Awaited<ReturnType<typeof usePageContent>> }>();
const { c, ch, img, alt, focus, raw, list, on } = props.ctx;
const book = useBooking();
const { bi } = useTx();
// 下面有 await，Nuxt 上下文要在第一个 await 之前取
const api = useApi();
const deps = useContentDeps();

// ---- 手机版 · 主推器械：从全部治疗里挑出这几个，取不到就不显示这一块（不影响首页其它部分） ----
// 前三个是指定的：EMFACE、PRF/PRP（对应治疗 Under-Eye Brightening）、微晶瓷（RADIESSE）；
// 后两个从已经上线的治疗里挑的：Thermage FLX、Exion
const DEVICE_SLUGS = ["emface", "under-eye-brightening", "radiesse", "thermage-flx", "exion"];
/** 标签文字（没写的用治疗名称的第一个词） */
const DEVICE_LABELS: Record<string, string> = {
  emface: "EMFACE",
  "under-eye-brightening": "PRF / PRP",
  radiesse: "RADIESSE",
  "thermage-flx": "Thermage",
  exion: "Exion"
};
const { data: treatmentList } = await useAsyncData("treatment-list", () => api<TreatmentSummary[]>("/treatments").catch(() => []));
const devices = computed(() =>
  DEVICE_SLUGS.map(slug => treatmentList.value?.find(t => t.slug === slug)).filter((t): t is TreatmentSummary => !!t)
);
// ---- 皮肤检测：读治疗 gold-skin-analysis，取不到就不显示这一块 ----
const SKIN_SLUG = "gold-skin-analysis";
const skin = computed(() => treatmentList.value?.find(t => t.slug === SKIN_SLUG) ?? null);
const devIdx = ref(0);
// 手机版：Find your treatment 当前展开的目标、到店流程当前展开的步骤（-1 表示都收起），默认展开第一个
const goalOpen = ref(0);
const stepOpen = ref(0);
/** 标签上只放品牌名：去掉 ®™ 和第一个空格之后的部分（“Exion™ Collagen Lift” → “Exion”） */
const shortName = (name: TreatmentSummary["name"]) => bi(name).replace(/[®™]/g, "").split(" ")[0];
const tabLabel = (d: TreatmentSummary) => DEVICE_LABELS[d.slug] ?? shortName(d.name);
/** 标签之间用左右方向键切换 */
function onDevKey(event: KeyboardEvent) {
  const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
  if (!step) return;
  event.preventDefault();
  devIdx.value = (devIdx.value + step + devices.value.length) % devices.value.length;
  (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>("[role=tab]")[devIdx.value]?.focus();
}

// ---- 手机版 · 会员卡片：读 Membership 页面内容；取不到就不显示 ----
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
const STAR_SLUGS = ["emface", "under-eye-brightening", "radiesse", "thermage-flx", "botox-xeomin", "rejuran"];
/** CMS 首页 Most loved 里没有的两项：名称和一句话（用现有治疗文案概括），图片读治疗卡片 */
const STAR_EXTRA: Record<string, { name: string; effect: string }> = {
  "under-eye-brightening": { name: "PRF / PRP", effect: "Brighter, healthier-looking under-eyes." },
  radiesse: { name: "RADIESSE®", effect: "Structure, and a boost to your own collagen." }
};
interface StarCard {
  slug: string;
  name: string;
  effect: string;
  image: string;
  focus?: string;
  alt: string;
}
const starCards = computed<StarCard[]>(() => {
  const fromCms = list("stars.items").map(i => ({ i, slug: raw<string>(`stars.items.${i}.treatment`) ?? "" }));
  const cards: StarCard[] = [];
  for (const slug of STAR_SLUGS) {
    const hit = fromCms.find(entry => entry.slug === slug);
    if (hit) {
      cards.push({
        slug,
        name: c(`stars.items.${hit.i}.name`),
        effect: c(`stars.items.${hit.i}.effect`),
        image: img(`stars.items.${hit.i}.image`),
        focus: focus(`stars.items.${hit.i}.image`),
        alt: alt(`stars.items.${hit.i}.image`)
      });
      continue;
    }
    const treatment = treatmentList.value?.find(entry => entry.slug === slug);
    if (!treatment) continue;
    const extra = STAR_EXTRA[slug];
    cards.push({
      slug,
      name: extra?.name ?? bi(treatment.name),
      effect: extra?.effect ?? bi(treatment.summary),
      image: treatment.card?.url ?? "",
      focus: treatment.card?.focus || undefined,
      alt: ""
    });
  }
  return cards;
});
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
    if (!mq.matches) {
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
  const cleanups = [setupStars(), setupSteps()];
  onBeforeUnmount(() => cleanups.forEach(fn => fn()));
});
useReveal({ threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
</script>
