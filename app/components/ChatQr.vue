<template>
  <!-- CMS-TODO(chat-qr): 「扫码联系我们」区块（眉标、标题、说明、WeChat 和 WhatsApp 两个二维码图片及图注），首页和 About 共用，目前整块写死 -->
  <section class="chatqr" aria-labelledby="chatqrT">
    <div class="chatqr-in">
      <p class="chatqr-eye rv">Stay in touch</p>
      <h2 id="chatqrT" class="chatqr-h rv" style="--d: 0.08s">Message us on <em>WeChat</em> or <em>WhatsApp</em></h2>
      <p class="chatqr-lede rv" style="--d: 0.16s">Scan a code to start a chat with our team.</p>
      <ul class="chatqr-list">
        <li class="chatqr-card rv" style="--d: 0.2s">
          <img class="chatqr-img" src="~/assets/img/contact/wechat-qr.jpg" alt="WeChat QR code for AURA Institute" width="480" height="480" loading="lazy" />
          <p class="chatqr-name">WeChat</p>
          <p class="chatqr-hint">Scan to add us on WeChat</p>
        </li>
        <li class="chatqr-card rv" style="--d: 0.3s">
          <img class="chatqr-img" src="~/assets/img/contact/whatsapp-qr.jpg" alt="WhatsApp QR code for AURA Institute" width="415" height="415" loading="lazy" />
          <p class="chatqr-name">WhatsApp</p>
          <p class="chatqr-hint">Scan to chat on WhatsApp</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
/* 颜色、字体变量由所在页面（.pg-home / .pg-about）提供，两页的色板一致 */
.chatqr {
  background: var(--surface);
  padding-block: clamp(72px, 8vw, 112px);
}
.chatqr-in {
  max-width: 1240px;
  margin: 0 auto;
  padding-inline: max(16px, env(safe-area-inset-left, 0px));
  text-align: center;
}
@media (min-width: 760px) {
  .chatqr-in { padding-inline: 48px; }
}
.chatqr-eye {
  margin: 0;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--clay);
}
.chatqr-h {
  margin: 14px 0 0;
  font-family: var(--serif);
  font-weight: 400;
  font-size: clamp(34px, 4vw, 54px);
  line-height: 1.05;
  color: var(--fg);
  text-wrap: balance;
}
.chatqr-h em {
  font-family: var(--serif);
  font-style: italic;
  color: var(--clay);
}
.chatqr-lede {
  margin: 14px 0 0;
  font-size: 15px;
  color: var(--ink);
}
.chatqr-list {
  list-style: none;
  margin: clamp(36px, 4vw, 52px) 0 0;
  padding: 0;
  display: flex;
  justify-content: center;
  gap: clamp(20px, 3vw, 40px);
}
.chatqr-card {
  width: min(100%, 260px);
  padding: 20px 20px 22px;
  background: var(--cream);
  border: 1px solid var(--line);
}
/* 二维码要白底、不留圆角，边缘清楚才好扫 */
.chatqr-img {
  display: block;
  width: 100%;
  height: auto;
  background: #fff;
}
.chatqr-name {
  margin: 18px 0 0;
  font-family: var(--serif);
  font-size: 26px;
  line-height: 1.1;
  color: var(--fg);
}
.chatqr-hint {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--muted);
}
@media (max-width: 560px) {
  .chatqr-list { flex-direction: column; align-items: center; }
  .chatqr-card { width: min(100%, 280px); }
}
</style>
