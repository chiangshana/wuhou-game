/**
 * 新手教程 — 遊戲開始前的說明覆蓋層
 * 使用 localStorage 記憶是否已看過，可跳過
 */

const TUTORIAL_KEY = 'wuhou_tutorial_seen_v1';

const SLIDES: { title: string; body: string }[] = [
    {
        title: '吳侯的遊戲',
        body: `<p class="tut-desc">建安十三年。赤壁的火還沒燒起來，但那個時代已經開始了。</p>

<p class="tut-desc">你是孫氏江東的大都督——最有用的人，也是最容易讓孫權睡不著覺的人。你要做的事很簡單，也很難：活下去，讓孫氏的江山站穩，同時讓孫權相信，你的刀是為他磨的，不是為你自己。</p>

<p class="tut-desc">這個遊戲改編自<strong>新三國（2010年，高希希導演版）</strong>的劇情脈絡，以周瑜、魯肅、呂蒙、陸遜四代大都督的視角，走完東吳從赤壁到夷陵的歷史。</p>`,
    },
    {
        title: '你的角色',
        body: `<p class="tut-desc">你的身份隨著世代更替：</p>

<div class="tut-roles">
  <div class="tut-role"><span class="tut-gen">第一世代</span><span class="tut-rname">周瑜（公瑾）</span><span class="tut-rsub">赤壁名將，江東柱石，孫策的知己</span></div>
  <div class="tut-role"><span class="tut-gen">第二世代</span><span class="tut-rname">魯肅（子敬）</span><span class="tut-rsub">外交謀士，荊州方略的主導者</span></div>
  <div class="tut-role"><span class="tut-gen">第三世代</span><span class="tut-rname">呂蒙（子明）</span><span class="tut-rsub">白衣渡江，奪取荊州的執行者</span></div>
  <div class="tut-role"><span class="tut-gen">第四世代</span><span class="tut-rname">陸遜（伯言）</span><span class="tut-rsub">夷陵之戰，火燒連營八百里</span></div>
</div>

<p class="tut-desc tut-mt">歲月流轉，世代更替。但孫權的信任與猜忌，始終是你最需要管理的事。</p>`,
    },
    {
        title: '遊戲目標',
        body: `<p class="tut-desc">遊戲持續 <strong>40回合</strong>。活到最後，讓孫權願意信任你——這說起來很簡單，做起來不那麼簡單。</p>

<div class="tut-goals">
  <div class="tut-goal tut-good">✓ <strong>君臣相知</strong> — 走完這四十天，孫權和你都清楚對方是什麼人</div>
  <div class="tut-goal tut-bad">✗ <strong>兵諫</strong> — 猜忌若到了無法收拾的地步，孫權不會只是不高興</div>
  <div class="tut-goal tut-bad">✗ <strong>功高震主</strong> — 有些功勞，立了之後反而成了禍</div>
  <div class="tut-goal tut-bad">✗ <strong>唇亡齒寒</strong> — 江東是你的根，你和它彼此依存</div>
</div>

<p class="tut-desc tut-mt">每個結局背後的具體條件，留給你在遊戲中慢慢摸索。還有一個特殊結局，需要你先走過一些別的路才能看見它。</p>`,
    },
    {
        title: '遊戲循環',
        body: `<p class="tut-desc">每一回合，選擇一個<strong>地點</strong>前往。抵達後，符合時機的歷史事件會自動觸發，你做出選擇，世界往前走。</p>

<div class="tut-locs">
  <div class="tut-loc"><span class="tut-icon">⚔</span><span><strong>大都督府</strong> — 軍政事務、將領關係、重要決策</span></div>
  <div class="tut-loc"><span class="tut-icon">👑</span><span><strong>吳侯宮</strong> — 與孫權的關係、宮廷政治、虎符試探</span></div>
  <div class="tut-loc"><span class="tut-icon">⛵</span><span><strong>江邊水寨</strong> — 水師訓練、赤壁、荊州戰事</span></div>
  <div class="tut-loc"><span class="tut-icon">📜</span><span><strong>書房</strong> — 謀略、情報分析、個人修練</span></div>
  <div class="tut-loc"><span class="tut-icon">🍶</span><span><strong>市坊酒肆</strong> — 民情、偶然遭遇、道聽途說</span></div>
</div>

<p class="tut-desc tut-mt">不同地點觸發不同事件，你的選擇決定故事走向與角色狀態。</p>`,
    },
    {
        title: '屬性系統',
        body: `<p class="tut-desc">頁面頂端的數值不只是裝飾——它們決定你能走哪條路、要付出什麼代價。</p>

<div class="tut-stats">
  <div class="tut-stat">
    <span class="tut-sname">體魄</span>
    <span class="tut-sbody">軍事行動的基礎。出征消耗體魄，歸零後強行出戰會引發舊傷，自動積累【吳侯的不滿】。</span>
  </div>
  <div class="tut-stat">
    <span class="tut-sname">魅力</span>
    <span class="tut-sbody">外交與懷柔的根基。魅力越高，每回合新增的讒言越少——你的聲望讓流言難以站穩腳跟。</span>
  </div>
  <div class="tut-stat">
    <span class="tut-sname">智謀</span>
    <span class="tut-sbody">謀略與洞察力。達到特定門檻，某些事件的隱藏選項會出現——用來看穿孫權真正想問的是什麼。</span>
  </div>
  <div class="tut-stat tut-stat-warn">
    <span class="tut-sname">權勢</span>
    <span class="tut-sbody">你在江東的聲名。征服牌每次 +1；<strong>≥7 時孫權每回合自動增加猜忌</strong>——功高震主，是把雙面刃。使用人物消除負面牌也會消耗權勢。</span>
  </div>
</div>

<div class="tut-warn">
  ⚠ 這四項屬性之間沒有「最優解」——打仗消耗體魄，外交磨損時間，功勞積累危機。每條路都有代價。
</div>`,
    },
    {
        title: '危險牌——不滿與猜忌',
        body: `<p class="tut-desc">你的手牌中，有些是危險的負面牌。放著不管會釀成大禍。</p>

<div class="tut-cards">
  <div class="tut-card tut-neg">
    <div class="tut-cname">🔴 吳侯的不滿</div>
    <div class="tut-cbody">孫權對你有所不滿。積累到 <strong>3 張</strong>，自動轉換為 1 張主公的猜忌。可透過人物或事件消除。<br>⚠ <strong>日終結算</strong>：每次前往地點時，若仍持有此牌，孫權芥蒂日深——自動再加一張。</div>
  </div>
  <div class="tut-card tut-neg">
    <div class="tut-cname">🔴🔴 主公的猜忌</div>
    <div class="tut-cbody">孫權深度懷疑你。積累到 <strong>7 張</strong>，觸發「兵諫」——孫權要求你以行動證明忠心。需用縱欲牌或特定事件處理。</div>
  </div>
</div>

<div class="tut-warn">
  ⚠ 讒言（隱性計數器）：某些選擇積累讒言，每滿 5 點生成 1 張吳侯的不滿。你看不見計數，但選擇時提示欄會告訴你。
</div>`,
    },
    {
        title: '功能牌——主動出擊',
        body: `<p class="tut-desc">你有三種可以主動使用的功能牌，用對了能扭轉局面。</p>

<div class="tut-cards">
  <div class="tut-card tut-func">
    <div class="tut-cname">⚔ 征服牌</div>
    <div class="tut-cbody">拖放至右欄「拓疆」區域，獲得 1 點<strong>權勢</strong>。<br>⚠ 小心：權勢過高而猜忌不降，會觸發「功高震主」結局。</div>
  </div>
  <div class="tut-card tut-func">
    <div class="tut-cname">💰 奢靡牌</div>
    <div class="tut-cbody">拖放至任意人物，借其居中周旋，消除 1 張<strong>吳侯的不滿</strong>。</div>
  </div>
  <div class="tut-card tut-func">
    <div class="tut-cname">🍷 縱欲牌</div>
    <div class="tut-cbody"><strong>拖放至人物欄頂端的孫權</strong>，消除 1 張主公的猜忌。唯一合法目標就是孫權本人。<br>⚠ 若拖放至其他任何人物，孫權立刻得知，爆發 7 張主公的猜忌。</div>
  </div>
</div>`,
    },
    {
        title: '人物系統',
        body: `<p class="tut-desc">右側欄顯示你招募的人物。他們可以協助你消除負面牌，但每回合只能出力一次。</p>

<div class="tut-npc-help">
  <div class="tut-npc-row">拖動 <span class="tut-tag tut-tag-neg">吳侯的不滿</span> 至合適的人物 → 消除一張不滿，<strong>消耗 1 點權勢</strong></div>
  <div class="tut-npc-row">拖動 <span class="tut-tag tut-tag-neg">主公的猜忌</span> 至<strong>金階</strong>人物 → 壓制猜忌，<strong>消耗 2 點權勢</strong>（銀階無此能力）</div>
  <div class="tut-npc-row">拖動 <span class="tut-tag tut-tag-func">縱欲牌</span> 至頂端<strong>孫權</strong> → 消除一張主公的猜忌，<strong>免費</strong>（孫權的容忍是另一種交換）</div>
</div>

<p class="tut-desc tut-mt">請求他人斡旋需要消耗你的聲望——你欠了人情，孫權也看在眼裡。人物在特定地點、特定回合自動招募。</p>

<div class="tut-warn">
  ⚠ 注意：某些人物互動中可能額外積累讒言。權勢過低時，消解危機的成本也越難承受。
</div>`,
    },
    {
        title: '準備好了',
        body: `<p class="tut-desc">你已經了解基本規則。幾點最後的提醒：</p>

<div class="tut-tips">
  <div class="tut-tip">📖 <strong>讀故事</strong> — 每個選擇後面都有一段敘事，比數值管理更重要的是理解這些人。</div>
  <div class="tut-tip">💡 <strong>看提示欄</strong> — 每個選擇下方的細字提示會告訴你這個決定的後果，包括看不見的讒言積累。</div>
  <div class="tut-tip">⏳ <strong>慢慢來</strong> — 遊戲沒有時間限制，選擇前可以思考。</div>
  <div class="tut-tip">🔁 <strong>可以重來</strong> — 結局觸發後可以重新開始，有些路只有在第二遍才能看見。</div>
  <div class="tut-tip">❓ <strong>隨時重看教程</strong> — 頁面頂端的「？教程」按鈕可以隨時開啟本說明。</div>
</div>

<p class="tut-start">東吳在等著你。孫權在看著你。</p>`,
    },
];

export function showTutorial(force = false): Promise<void> {
    return new Promise(resolve => {
        if (!force && localStorage.getItem(TUTORIAL_KEY)) {
            resolve();
            return;
        }

        let currentSlide = 0;

        // ── Build overlay ──────────────────────────────────────────────
        const overlay = document.createElement('div');
        overlay.id = 'tutorial-overlay';
        overlay.innerHTML = `
<div class="tut-box">
  <div class="tut-header">
    <span class="tut-badge">新手教程</span>
    <button class="tut-skip" id="tut-skip">跳過教程</button>
  </div>
  <div class="tut-slide-title" id="tut-slide-title"></div>
  <div class="tut-slide-body" id="tut-slide-body"></div>
  <div class="tut-footer">
    <div class="tut-dots" id="tut-dots"></div>
    <div class="tut-nav">
      <button class="btn tut-prev" id="tut-prev">← 上一頁</button>
      <button class="btn tut-next" id="tut-next"></button>
    </div>
  </div>
</div>`;

        document.body.appendChild(overlay);

        const titleEl    = document.getElementById('tut-slide-title')!;
        const bodyEl     = document.getElementById('tut-slide-body')!;
        const dotsEl     = document.getElementById('tut-dots')!;
        const prevBtn    = document.getElementById('tut-prev') as HTMLButtonElement;
        const nextBtn    = document.getElementById('tut-next') as HTMLButtonElement;
        const skipBtn    = document.getElementById('tut-skip') as HTMLButtonElement;

        function buildDots() {
            dotsEl.innerHTML = '';
            SLIDES.forEach((_, i) => {
                const d = document.createElement('span');
                d.className = 'tut-dot' + (i === currentSlide ? ' tut-dot-active' : '');
                d.addEventListener('click', () => { currentSlide = i; render(); });
                dotsEl.appendChild(d);
            });
        }

        function render() {
            const slide = SLIDES[currentSlide];
            titleEl.textContent = slide.title;
            bodyEl.innerHTML = slide.body;
            prevBtn.style.visibility = currentSlide === 0 ? 'hidden' : 'visible';
            const isLast = currentSlide === SLIDES.length - 1;
            nextBtn.textContent = isLast ? '開始遊戲 →' : '下一頁 →';
            nextBtn.className = 'btn tut-next' + (isLast ? ' tut-next-final' : '');
            buildDots();
        }

        function dismiss() {
            localStorage.setItem(TUTORIAL_KEY, '1');
            overlay.style.opacity = '0';
            overlay.style.transition = 'opacity 0.3s ease';
            setTimeout(() => {
                overlay.remove();
                resolve();
            }, 300);
        }

        nextBtn.addEventListener('click', () => {
            if (currentSlide < SLIDES.length - 1) {
                currentSlide++;
                render();
            } else {
                dismiss();
            }
        });

        prevBtn.addEventListener('click', () => {
            if (currentSlide > 0) {
                currentSlide--;
                render();
            }
        });

        skipBtn.addEventListener('click', dismiss);

        // Keyboard navigation
        document.addEventListener('keydown', function handler(e) {
            if (!document.getElementById('tutorial-overlay')) {
                document.removeEventListener('keydown', handler);
                return;
            }
            if (e.key === 'ArrowRight' || e.key === 'Enter') nextBtn.click();
            if (e.key === 'ArrowLeft') prevBtn.click();
            if (e.key === 'Escape') skipBtn.click();
        });

        render();
    });
}
