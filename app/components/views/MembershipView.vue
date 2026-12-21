<template>
  <main>
    <div class="wrap crumbs">
      <NuxtLink to="/">{{ tx("Home") }}</NuxtLink> / {{ tx("Membership") }} / {{ plainText(ch("hero.titleLines.0")) }} {{ plainText(ch("hero.titleLines.1")) }}
    </div>

    <section v-if="on('hero')" id="top" class="phero">
      <div class="wrap">
        <div ref="frameEl" class="pframe">
          <img :src="img('hero.image')" :alt="alt('hero.image')" :style="{ objectPosition: focus('hero.image') }" />
          <p class="ptag rv" style="--d: 0.5s">
            <span>{{ c("hero.tag.kicker") }}</span><i>{{ c("hero.tag.line") }}</i>
          </p>
          <h1 ref="titleEl" class="ptitle" :aria-label="`${plainText(ch('hero.titleLines.0'))} ${plainText(ch('hero.titleLines.1'))}`">
            <span v-for="i in list('hero.titleLines')" :key="i" class="ln"><i :style="{ '--d': `${0.2 + i * 0.16}s` }" v-html="ch(`hero.titleLines.${i}`)" /></span>
          </h1>
        </div>
        <div class="pbody">
          <div class="pl">
            <p class="eyebrow kicker rv" style="--d: 0.1s">{{ c("hero.kicker") }}</p>
            <p class="pline rv" style="--d: 0.18s" v-html="ch('hero.tagline')" />
            <div class="pjoin rv" style="--d: 0.3s">
              <a class="btn" href="#book" role="button" @click.prevent="book.open({ preset: raw<string>('hero.join.bookPreset') })">{{ c("hero.join.label") }}</a>
              <p v-if="on('talkDialog')" class="ptalk">
                {{ c("hero.talk.lead") }} <a href="#faq" aria-haspopup="dialog" aria-controls="talk" @click.prevent="talk?.showModal()">{{ c("hero.talk.linkLabel") }} <span aria-hidden="true">→</span></a>
              </p>
            </div>
          </div>
          <div class="pr">
            <p class="lede rv" style="--d: 0.26s">{{ c("hero.lede") }}</p>
            <div class="pprice rv" style="--d: 0.32s">
              <p class="pricetag"><b>{{ c("hero.price.amount") }}</b><span>{{ c("hero.price.unit") }}</span></p>
              <p class="pricenote">{{ c("hero.price.note") }}</p>
            </div>
            <div class="chips rv" style="--d: 0.38s">
              <span v-for="i in list('hero.chips')" :key="i">{{ c(`hero.chips.${i}`) }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section v-if="on('included')" id="how" class="tsec alt">
      <div class="wrap">
        <div class="hhead">
          <div class="head">
            <p class="eyebrow rv">{{ c("included.eyebrow") }}</p>
            <h2 class="rv" style="--d: 0.08s" v-html="ch('included.title')" />
          </div>
          <div class="hintro rv" style="--d: 0.16s">
            <p>{{ c("included.intro") }}</p>
            <p v-if="c('included.tagline')" class="tagline">{{ c("included.tagline") }}</p>
          </div>
        </div>
        <div id="inc3" class="inc3">
          <article v-for="i in list('included.cards')" :key="i">
            <p class="num rv" :style="{ '--d': `${(i * 0.3).toFixed(1)}s` }">{{ c(`included.cards.${i}.number`) }}</p>
            <p class="cap">{{ c(`included.cards.${i}.caption`) }}</p>
            <span class="lbl">{{ c(`included.cards.${i}.label`) }}</span>
            <h3>{{ c(`included.cards.${i}.title`) }}</h3>
            <p>{{ c(`included.cards.${i}.text`) }}</p>
            <NuxtLink v-if="raw(`included.cards.${i}.link.path`)" class="more" :to="raw<string>(`included.cards.${i}.link.path`)!">{{ c(`included.cards.${i}.link.label`) }} →</NuxtLink>
          </article>
        </div>
        <div class="incfoot rv">
          <span>{{ c("included.foot.note") }}</span>
          <a href="#book" role="button" @click.prevent="book.open({ preset: raw<string>('included.foot.link.bookPreset') })">{{ c("included.foot.link.label") }} →</a>
        </div>
      </div>
    </section>

    <!-- CMS-TODO(membership-tiers): 会员档位区块（Prime + Silver / Gold / Diamond / Black 共五档），内容来自运营给的会员表格。
         Prime 卡的价格、说明、权益取自上面 hero（已接 CMS），不是写死的；"Non-refundable"、区块标题和简介是写死的。
         Silver / Gold / Diamond / Black 四档的充值额、赠送额和权益写死在下面 script 的 TIERS 里。
         迁进 CMS 时建议做成 tiers.items 列表（name、topUp、bonus、perks[]），区块标题和简介也各一个字段。 -->
    <section id="tiers" class="tsec tiers" aria-labelledby="tiersT">
      <div class="wrap">
        <div class="head">
          <p class="eyebrow rv">Memberships</p>
          <h2 id="tiersT" class="rv" style="--d: 0.08s">Five ways to <em>belong</em></h2>
          <p class="rv" style="--d: 0.16s">AURA Prime is a monthly membership. Silver, Gold, Diamond and Black are prepaid: top up once, receive bonus credit, and unlock more at every level.</p>
        </div>
        <div class="tgrid">
          <article class="tprime rv">
            <div class="tp-l">
              <p class="tlabel">Monthly</p>
              <h3 class="tname"><span>AURA</span> <em>Prime</em></h3>
              <p class="tprice"><b>{{ c("hero.price.amount") }}</b><span>{{ c("hero.price.unit") }}</span></p>
              <p class="tnote">{{ c("hero.price.note") }} · Non-refundable</p>
            </div>
            <div class="tp-r">
              <ul class="tperks">
                <li v-for="i in list('hero.chips')" :key="i">{{ c(`hero.chips.${i}`) }}</li>
              </ul>
              <div class="tact">
                <a class="btn" href="#book" role="button" @click.prevent="book.open({ preset: raw<string>('hero.join.bookPreset') })">{{ c("hero.join.label") }}</a>
                <a class="tmore" href="#how">See what’s included →</a>
              </div>
            </div>
          </article>
          <article v-for="(t, i) in TIERS" :key="t.key" class="tcard rv" :class="`is-${t.key}`" :style="{ '--d': `${(i * 0.08).toFixed(2)}s` }">
            <p class="tlabel">Prepaid</p>
            <h3 class="tname"><span>AURA</span> <em>{{ t.name }}</em></h3>
            <p class="tprice"><b>{{ t.topUp }}</b><span>top-up</span></p>
            <p class="tbonus">+ {{ t.bonus }} bonus credit</p>
            <ul class="tperks">
              <li v-for="perk in t.perks" :key="perk">{{ perk }}</li>
            </ul>
            <a class="tmore" href="#faq" aria-haspopup="dialog" aria-controls="talk" @click.prevent="openTalk">Ask about AURA {{ t.name }} →</a>
          </article>
        </div>
      </div>
    </section>

    <section v-if="on('faq')" id="faq" class="tsec">
      <div class="wrap faqrev">
        <div class="faqside">
          <div class="head">
            <p class="eyebrow rv">{{ c("faq.eyebrow") }}</p>
            <h2 class="rv" style="--d: 0.08s" v-html="ch('faq.title')" />
          </div>
          <div class="ph rv-img"><img :src="img('faq.image')" :alt="alt('faq.image')" :style="{ objectPosition: focus('faq.image') }" /></div>
        </div>
        <div ref="faqEl" class="faqlist">
          <details v-for="i in list('faq.items')" :key="i" class="rv">
            <summary>{{ c(`faq.items.${i}.q`) }}</summary>
            <div v-html="ch(`faq.items.${i}.a`)" />
          </details>
        </div>
      </div>
    </section>

    <section v-if="on('closing')" id="book" class="closing tsec">
      <img :src="img('closing.image')" alt="" aria-hidden="true" :style="{ objectPosition: focus('closing.image') }" />
      <div class="wrap">
        <h2 class="rv" v-html="ch('closing.title')" />
        <p class="rv" style="--d: 0.1s">{{ c("closing.text") }}</p>
        <a class="btn rv" style="--d: 0.2s" href="#book" role="button" @click.prevent="book.open({ preset: raw<string>('closing.cta.bookPreset') })">{{ c("closing.cta.label") }}</a>
      </div>
    </section>

    <!-- Talk to us first -->
    <dialog v-if="on('talkDialog')" id="talk" ref="talk" class="talkdlg" aria-labelledby="talkT" @click="onBackdrop">
      <div class="tin">
        <button type="button" class="x" aria-label="Close" @click="talk?.close()">×</button>
        <div class="tx">
          <p class="eyebrow cl">{{ c("talkDialog.eyebrow") }}</p>
          <h2 id="talkT" v-html="ch('talkDialog.title')" />
          <p class="lead">{{ c("talkDialog.lead") }}</p>
          <dl>
            <template v-for="i in list('talkDialog.rows')" :key="i">
              <div v-if="on(`talkDialog.rows.${i}`) && c(`talkDialog.rows.${i}.html`)">
                <dt>{{ c(`talkDialog.rows.${i}.label`) }}</dt>
                <dd v-html="ch(`talkDialog.rows.${i}.html`)" />
              </div>
            </template>
          </dl>
        </div>
        <div class="bk">
          <p class="eyebrow">{{ c("talkDialog.consult.eyebrow") }}</p>
          <h3 v-html="ch('talkDialog.consult.title')" />
          <ul>
            <li v-for="i in list('talkDialog.consult.bullets')" :key="i">{{ c(`talkDialog.consult.bullets.${i}`) }}</li>
          </ul>
          <a class="btn" href="#book" role="button" @click.prevent="openConsult">{{ c("talkDialog.consult.cta") }} →</a>
          <p class="fine">{{ c("talkDialog.consult.fine") }}</p>
        </div>
      </div>
    </dialog>
  </main>
</template>

<script setup lang="ts">
import "~/assets/css/pages/membership.css";
import "~/assets/css/pages/membership.extra.css";

const props = defineProps<{ ctx: Awaited<ReturnType<typeof usePageContent>> }>();
const { c, ch, img, alt, focus, raw, list, on } = props.ctx;
const { tx } = useTx();
const book = useBooking();

const talk = ref<HTMLDialogElement>();
const frameEl = ref<HTMLElement>();
const titleEl = ref<HTMLElement>();
const faqEl = ref<HTMLElement>();

// CMS-TODO(membership-tiers): 四档充值会员，内容来自运营的会员表格；四档的展示方式完全一致，页面上不带"暂定"之类的标记。
// 折扣按表格换算：9 折 = 10% off，8.5 折 = 15% off，8 折 = 20% off，7.5 折 = 25% off。
const SKIN_PLAN = "Unlimited skin analysis and an annual skincare plan";
const SHARE_CREDIT = "Share your account credit with 1 friend";
const EVENTS = "Priority sign-up for member events and private events";
const COLLAGEN = "One collagen-stimulating treatment (valued at $800)";
const BIRTHDAY_GIFT = "Birthday month: a gift from Hermès";
const TIERS = [
  { key: "silver", name: "Silver", topUp: "$3,000", bonus: "$300", perks: [SKIN_PLAN, "10% off products"] },
  {
    key: "gold",
    name: "Gold",
    topUp: "$5,000",
    bonus: "$800",
    perks: [SKIN_PLAN, "15% off products", SHARE_CREDIT, EVENTS, "Birthday month: a HydraFacial® gift set"]
  },
  {
    key: "diamond",
    name: "Diamond",
    topUp: "$10,000",
    bonus: "$2,000",
    perks: [SKIN_PLAN, "20% off products", SHARE_CREDIT, EVENTS, COLLAGEN, BIRTHDAY_GIFT]
  },
  {
    key: "black",
    name: "Black",
    topUp: "$30,000",
    bonus: "$8,000",
    perks: [
      SKIN_PLAN,
      "25% off products",
      SHARE_CREDIT,
      EVENTS,
      COLLAGEN,
      BIRTHDAY_GIFT,
      "One syringe of hyaluronic acid filler, any brand (valued at $850)",
      "Rockefeller membership card (valued at $2,000)"
    ]
  }
];

// 充值档位的咨询入口：打开 "Talk to us" 弹窗（没有弹窗内容时退回到预约咨询），不在页面里做付款
function openTalk() {
  if (talk.value) talk.value.showModal();
  else book.open({ preset: "consultation" });
}

const onBackdrop = (event: MouseEvent) => {
  if (event.target === talk.value) talk.value?.close();
};
function openConsult() {
  talk.value?.close();
  book.open({ preset: "consultation" });
}

useOneOpen(faqEl);
useReveal();
useFitChips();
// 首屏：图片与标题在首帧之后淡入
onMounted(() => requestAnimationFrame(() => requestAnimationFrame(() => [frameEl.value, titleEl.value].forEach(el => el?.classList.add("in")))));
</script>
