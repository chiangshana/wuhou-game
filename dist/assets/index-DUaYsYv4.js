(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const a of i)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(i){const a={};return i.integrity&&(a.integrity=i.integrity),i.referrerPolicy&&(a.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?a.credentials="include":i.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(i){if(i.ep)return;i.ep=!0;const a=e(i);fetch(i.href,a)}})();const D={DISSATISFACTION:4000001,SUSPICION:4000002,INDULGE:3000004,CONQUEST:3000001,EXTRAVAGANCE:3000002,KILLING:3000003},{DISSATISFACTION:g,SUSPICION:m,INDULGE:S,CONQUEST:I,EXTRAVAGANCE:A,KILLING:R}=D;class G{constructor(t,e,n,i,a={},o={}){this.listeners=[],this.cards=t,this.events=e,this.endings=n,this.config=i,this.npcs=a,this.locations=o,this.state=this.createInitialState()}getNpcs(){return this.npcs}getLocations(){return this.locations}createInitialState(){const t={};for(const e of Object.keys(this.config.counters))t[e]=0;return{round:0,generation:1,hand:[R],counters:t,flags:{...this.config.flags},activeEvents:[],log:[],phase:"idle",currentEvent:null,currentSettlementIndex:0,pendingChoice:null,ending:null,currentLocation:null,recruitedNpcs:[],npcUsed:[]}}onChange(t){this.listeners.push(t)}emit(){for(const t of this.listeners)t({...this.state})}getState(){return{...this.state}}start(){this.log("歡迎來到《吳侯的遊戲》。");const t=Object.values(this.events).find(e=>e.auto_start);t&&this.triggerEvent(t.id),this.emit()}log(t){this.state.log.push(t),this.state.log.length>200&&this.state.log.splice(0,50)}countCard(t){return this.state.hand.filter(e=>e===t).length}syncDerivedCounters(){this.state.counters.suspicion=this.countCard(m),this.state.counters.dissatisfaction=this.countCard(g)}addCard(t){const e=this.cards[String(t)];if(e){if(e.type==="negative"&&e.stack_limit&&this.countCard(t)+1>=e.stack_limit&&e.on_max_stack){this.state.hand=this.state.hand.filter(i=>i!==t),this.log(`【${e.name}】已堆疊至上限，自動合成……`),this.addCard(e.on_max_stack.add_card),this.syncDerivedCounters();return}e.is_only&&this.state.hand.includes(t)||(this.state.hand.push(t),this.log(`獲得卡牌：【${e.name}】`),this.syncDerivedCounters(),this.checkBingian())}}removeCard(t){const e=this.state.hand.indexOf(t);e!==-1&&(this.state.hand.splice(e,1),this.syncDerivedCounters())}removeCards(t,e,n){const i=Math.min(e,this.countCard(t));for(let a=0;a<i;a++)this.removeCard(t);i>0&&this.log(`消除 ${i} 張【${n}】`)}canUseCard(t){return this.state.phase==="idle"&&this.state.hand.includes(t)}checkBingian(){this.countCard(m)>=7&&!this.state.flags.bingian_triggered&&(this.state.flags.bingian_triggered=!0,this.log(`
猜忌已滿七張！下一事件將觸發【兵諫】——`),this.state.activeEvents.unshift("E010"))}applyEffect(t){if(t.prompt&&this.log(t.prompt),t.tips_text&&this.log(t.tips_text),t.add_card!==void 0){const e=Array.isArray(t.add_card)?t.add_card:[t.add_card];for(const n of e)this.addCard(n)}if(t.remove_card!==void 0){const e=Array.isArray(t.remove_card)?t.remove_card:[t.remove_card];for(const n of e)this.removeCard(n)}for(const[e,n]of Object.entries(t))e.startsWith("counter+")&&typeof n=="number"&&this.modCounter(e.slice(8),n),e.startsWith("counter-")&&typeof n=="number"&&this.modCounter(e.slice(8),-n);if(t.set_flag)for(const[e,n]of Object.entries(t.set_flag))this.state.flags[e]=n;if(t.slander_tick&&(this.modCounter("slander",t.slander_tick),this.getCounter("slander")>=5&&(this.addCard(g),this.modCounter("slander",-5),this.log("讒言積累觸發：獲得【吳侯的不滿】"))),t.remove_suspicion&&this.removeCards(m,t.remove_suspicion,"大猜忌"),t.remove_dissatisfaction&&this.removeCards(g,t.remove_dissatisfaction,"吳侯的不滿"),t.event_on)for(const e of t.event_on)this.state.activeEvents.push(e);if(t.generation_up){this.state.generation++,this.state.counters.generation=this.state.generation;const e=this.config.generation_map,n=e==null?void 0:e[String(this.state.generation)];n&&this.log(`
── 世代更迭：現在由【${n.name}】執掌江東大局 ──`)}t.recruit_npc&&this.recruitNpc(t.recruit_npc)}recruitNpc(t){if(this.state.recruitedNpcs.includes(t))return;const e=this.npcs[t];e&&(e.death_flag&&this.state.flags[e.death_flag]||(this.state.recruitedNpcs.push(t),this.log(`
新人物加入陣容：【${e.name}】${e.title}`)))}autoRecruitNpcs(){for(const[t,e]of Object.entries(this.npcs))if(e.recruit_round&&!(e.generation_min&&this.state.generation<e.generation_min)){if(e.recruit_location){if(e.recruit_location!==this.state.currentLocation||this.state.round<e.recruit_round)continue}else if(e.recruit_round!==this.state.round)continue;this.recruitNpc(t)}}modCounter(t,e){t in this.state.counters||(this.state.counters[t]=0),this.state.counters[t]=Math.max(0,this.state.counters[t]+e)}getCounter(t){return this.state.counters[t]??0}useIndulgeCard(t){if(this.canUseCard(S)){if(this.removeCard(S),t&&this.npcs[t]){for(let e=0;e<7;e++)this.addCard(m);this.log(`
孫權聽說了這件事。他什麼都沒說，你的手牌裡多了七張【大猜忌】。`),this.emit();return}if(this.countCard(m)===0){this.log(`
【縱欲牌】已用，但目前無猜忌可消。`),this.emit();return}this.removeCards(m,1,"大猜忌"),this.log(`
你以縱欲之策消解孫權的猜忌，今日太平。`),this.state.flags.bingian_triggered=!1,this.emit()}}useExtravaganceCard(t){if(!this.canUseCard(A)||this.countCard(g)===0||t&&this.state.npcUsed.includes(t))return;this.removeCard(A),this.removeCards(g,1,"吳侯的不滿");const e=t?this.npcs[t]:null;e?(this.state.npcUsed.push(t),this.log(`
你令【${e.name}】代為轉圜，大撒金銀，吳侯稍感安慰。`)):this.log(`
你使用了【奢靡牌】，大撒金銀，吳侯今日稍感安慰。`),this.emit()}cancelViaNpc(t,e){var o;if(this.state.phase!=="idle"||this.state.npcUsed.includes(t))return;const n=this.npcs[t];if(!n)return;const i=e===m?"suspicion":e===g?"dissatisfaction":null;if(!i||!((o=n.cancels)!=null&&o.includes(i))||!this.state.hand.includes(e))return;this.removeCard(e),this.state.npcUsed.push(t);const a=i==="suspicion"?"大猜忌":"吳侯的不滿";this.log(`
【${n.name}】出面周旋，消解一張【${a}】。`),this.emit()}useConquestCard(){this.canUseCard(I)&&(this.removeCard(I),this.modCounter("authority",1),this.log(`
你使用了【征服牌】，又拿下一城。當前權勢：${this.getCounter("authority")}`),this.checkEndings(),this.emit())}dequeueNextEvent(){if(this.state.activeEvents.length===0){this.checkEndings();return}const t=this.state.activeEvents.shift();this.triggerEvent(t)}triggerEvent(t){const e=this.events[t];if(!e){this.log(`[缺少事件: ${t}]`);return}this.state.currentEvent=e,this.state.currentSettlementIndex=0,this.state.phase="event",this.log(`
── ${e.name} ──`),this.processCurrentSettlement()}processCurrentSettlement(){const t=this.state.currentEvent;if(!t)return;const e=t.settlement[this.state.currentSettlementIndex];if(!e){this.endEvent();return}e.tips_text&&this.log(e.tips_text);const n=e.action;if(n.confirm){this.state.pendingChoice={type:"confirm",data:n.confirm,settlementAction:n},this.emit();return}if(n.option){this.state.pendingChoice={type:"option",data:n.option,settlementAction:n},this.emit();return}this.applyEffect(n),this.state.currentSettlementIndex++,this.processCurrentSettlement()}resolveConfirm(t){const e=this.state.pendingChoice;if(!e||e.type!=="confirm")return;this.state.pendingChoice=null;const n=e.settlementAction;t&&n.success?this.applyEffect(n.success):!t&&n.failed&&this.applyEffect(n.failed),this.state.currentSettlementIndex++,this.processCurrentSettlement(),this.emit()}resolveOption(t){var i;const e=this.state.pendingChoice;if(!e||e.type!=="option")return;this.state.pendingChoice=null;const n=e.settlementAction;(i=n.cases)!=null&&i[t]&&this.applyEffect(n.cases[t]),this.state.currentSettlementIndex++,this.processCurrentSettlement(),this.emit()}endEvent(){const t=this.state.currentEvent;t!=null&&t.location&&(this.state.flags[`event_done_${t.id}`]=!0),this.state.currentEvent=null,this.state.phase="idle",this.state.currentLocation=null,this.dequeueNextEvent(),this.emit()}goToLocation(t){if(this.state.phase!=="idle")return;this.state.round>0&&this.countCard(g)>0&&(this.log(`
【日終結算】積怨未消，吳侯心中芥蒂日深——`),this.addCard(g));const e=this.locations[t];this.state.currentLocation=t,this.state.round++,this.state.counters.round=this.state.round,this.state.counters.generation=this.state.generation,this.log(`
═══ 第 ${this.state.round} 日 ═══`),e&&this.log(`── 前往【${e.name}】 ──`),this.state.npcUsed=[],this.autoRecruitNpcs();for(const n of Object.values(this.events))this.shouldTrigger(n,t)&&this.state.activeEvents.push(n.id);this.dequeueNextEvent(),this.state.phase==="idle"&&(this.state.currentLocation=null),this.emit()}nextRound(){this.goToLocation(this.state.currentLocation??"headquarters")}shouldTrigger(t,e){if(t.location&&t.location!==e||t.auto_start)return!1;const n=t.on,i=`event_done_${t.id}`;if(t.location){if(this.state.flags[i])return!1;if(n.round_every)return!0;if(n.round_once){const a=n.round_once;return this.state.round>=a&&this.state.round<=a+3}if(n.round_interval){const a=n.round_interval,o=n.round_fixed??0;return this.state.round>=o&&(this.state.round-o)%a===0}return!1}if(n.round_every)return!0;if(n.round_interval){const a=n.round_interval,o=n.round_fixed??0;return this.state.round>=o&&(this.state.round-o)%a===0}return n.round_once?this.state.round===n.round_once&&!this.state.flags[i]:!1}checkEndings(){if(this.state.phase==="idle"){for(const t of Object.values(this.endings))if(!t.locked&&this.matchCondition(t.condition)){this.state.phase="over",this.state.ending=t,this.log(`
══ 結局：【${t.name}】 ══`),this.log(t.sub_name);return}}}matchCondition(t){if(Object.keys(t).length===0)return!1;for(const[e,n]of Object.entries(t))if(e.startsWith("counter.")){const i=e.slice(8);let a,o;i.endsWith(">=")?(a=i.slice(0,-2),o=">="):i.endsWith("=")?(a=i.slice(0,-1),o="="):(a=i,o="=");const r=this.getCounter(a);if(o===">="&&r<n||o==="="&&r!==n)return!1}else if(e.startsWith("flag.")){if(this.state.flags[e.slice(5)]!==n)return!1}else if(e==="card_count_gte"){const{id:i,count:a}=n;if(this.countCard(i)<a)return!1}return!0}getCardDef(t){return this.cards[String(t)]}}const k="wuhou_tutorial_seen_v1",x=[{title:"吳侯的遊戲",body:`<p class="tut-desc">建安十三年。赤壁的火還沒燒起來，但那個時代已經開始了。</p>

<p class="tut-desc">你是孫氏江東的大都督——最有用的人，也是最容易讓孫權睡不著覺的人。你要做的事很簡單，也很難：活下去，讓孫氏的江山站穩，同時讓孫權相信，你的刀是為他磨的，不是為你自己。</p>

<p class="tut-desc">這個遊戲改編自<strong>新三國（2010年，高希希導演版）</strong>的劇情脈絡，以周瑜、魯肅、呂蒙、陸遜四代大都督的視角，走完東吳從赤壁到夷陵的歷史。</p>`},{title:"你的角色",body:`<p class="tut-desc">你的身份隨著世代更替：</p>

<div class="tut-roles">
  <div class="tut-role"><span class="tut-gen">第一世代</span><span class="tut-rname">周瑜（公瑾）</span><span class="tut-rsub">赤壁名將，江東柱石，孫策的知己</span></div>
  <div class="tut-role"><span class="tut-gen">第二世代</span><span class="tut-rname">魯肅（子敬）</span><span class="tut-rsub">外交謀士，荊州方略的主導者</span></div>
  <div class="tut-role"><span class="tut-gen">第三世代</span><span class="tut-rname">呂蒙（子明）</span><span class="tut-rsub">白衣渡江，奪取荊州的執行者</span></div>
  <div class="tut-role"><span class="tut-gen">第四世代</span><span class="tut-rname">陸遜（伯言）</span><span class="tut-rsub">夷陵之戰，火燒連營八百里</span></div>
</div>

<p class="tut-desc tut-mt">歲月流轉，世代更替。但孫權的信任與猜忌，始終是你最需要管理的事。</p>`},{title:"遊戲目標",body:`<p class="tut-desc">遊戲持續 <strong>40回合</strong>。活到最後，讓孫權願意信任你——這說起來很簡單，做起來不那麼簡單。</p>

<div class="tut-goals">
  <div class="tut-goal tut-good">✓ <strong>君臣相知</strong> — 走完這四十天，孫權和你都清楚對方是什麼人</div>
  <div class="tut-goal tut-bad">✗ <strong>兵諫</strong> — 猜忌若到了無法收拾的地步，孫權不會只是不高興</div>
  <div class="tut-goal tut-bad">✗ <strong>功高震主</strong> — 有些功勞，立了之後反而成了禍</div>
  <div class="tut-goal tut-bad">✗ <strong>唇亡齒寒</strong> — 江東是你的根，你和它彼此依存</div>
</div>

<p class="tut-desc tut-mt">每個結局背後的具體條件，留給你在遊戲中慢慢摸索。還有一個特殊結局，需要你先走過一些別的路才能看見它。</p>`},{title:"遊戲循環",body:`<p class="tut-desc">每一回合，選擇一個<strong>地點</strong>前往。抵達後，符合時機的歷史事件會自動觸發，你做出選擇，世界往前走。</p>

<div class="tut-locs">
  <div class="tut-loc"><span class="tut-icon">⚔</span><span><strong>大都督府</strong> — 軍政事務、將領關係、重要決策</span></div>
  <div class="tut-loc"><span class="tut-icon">👑</span><span><strong>吳侯宮</strong> — 與孫權的關係、宮廷政治、虎符試探</span></div>
  <div class="tut-loc"><span class="tut-icon">⛵</span><span><strong>江邊水寨</strong> — 水師訓練、赤壁、荊州戰事</span></div>
  <div class="tut-loc"><span class="tut-icon">📜</span><span><strong>書房</strong> — 謀略、情報分析、個人修練</span></div>
  <div class="tut-loc"><span class="tut-icon">🍶</span><span><strong>市坊酒肆</strong> — 民情、偶然遭遇、道聽途說</span></div>
</div>

<p class="tut-desc tut-mt">不同地點觸發不同事件，你的選擇決定故事走向與角色狀態。</p>`},{title:"危險牌——不滿與猜忌",body:`<p class="tut-desc">你的手牌中，有些是危險的負面牌。放著不管會釀成大禍。</p>

<div class="tut-cards">
  <div class="tut-card tut-neg">
    <div class="tut-cname">🔴 吳侯的不滿</div>
    <div class="tut-cbody">孫權對你有所不滿。積累到 <strong>3 張</strong>，自動轉換為 1 張大猜忌。可透過人物或事件消除。</div>
  </div>
  <div class="tut-card tut-neg">
    <div class="tut-cname">🔴🔴 大猜忌</div>
    <div class="tut-cbody">孫權深度懷疑你。積累到 <strong>7 張</strong>，觸發「兵諫」——孫權要求你以行動證明忠心。需用縱欲牌或特定事件處理。</div>
  </div>
</div>

<div class="tut-warn">
  ⚠ 讒言（隱性計數器）：某些選擇積累讒言，每滿 5 點生成 1 張吳侯的不滿。你看不見計數，但選擇時提示欄會告訴你。
</div>`},{title:"功能牌——主動出擊",body:`<p class="tut-desc">你有三種可以主動使用的功能牌，用對了能扭轉局面。</p>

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
    <div class="tut-cbody"><strong>拖放至人物欄最上方的孫權</strong>，消除 1 張大猜忌。<br>⚠ 若拖放至其他人物，孫權立刻震怒，爆發 7 張大猜忌。</div>
  </div>
</div>`},{title:"人物系統",body:`<p class="tut-desc">右側欄顯示你招募的人物。他們可以協助你消除負面牌，但每回合只能出力一次。</p>

<div class="tut-npc-help">
  <div class="tut-npc-row">拖動 <span class="tut-tag tut-tag-neg">吳侯的不滿</span> 至合適的人物 → 由其代為轉圜，消除一張不滿</div>
  <div class="tut-npc-row">拖動 <span class="tut-tag tut-tag-neg">大猜忌</span> 至金階/銀階人物 → 借其聲望壓制猜忌</div>
</div>

<p class="tut-desc tut-mt">人物在特定地點、特定回合自動招募。某些事件也會帶來新人物。</p>

<div class="tut-warn">
  ⚠ 注意人物屬性：有些人物在互動中可能累積讒言，需要謹慎使用。
</div>`},{title:"準備好了",body:`<p class="tut-desc">你已經了解基本規則。幾點最後的提醒：</p>

<div class="tut-tips">
  <div class="tut-tip">📖 <strong>讀故事</strong> — 每個選擇後面都有一段敘事，比數值管理更重要的是理解這些人。</div>
  <div class="tut-tip">💡 <strong>看提示欄</strong> — 每個選擇下方的細字提示會告訴你這個決定的後果，包括看不見的讒言積累。</div>
  <div class="tut-tip">⏳ <strong>慢慢來</strong> — 遊戲沒有時間限制，選擇前可以思考。</div>
  <div class="tut-tip">🔁 <strong>可以重來</strong> — 結局觸發後可以重新開始，有些路只有在第二遍才能看見。</div>
</div>

<p class="tut-start">東吳在等著你。孫權在看著你。</p>`}];function q(s=!1){return new Promise(t=>{if(!s&&localStorage.getItem(k)){t();return}let e=0;const n=document.createElement("div");n.id="tutorial-overlay",n.innerHTML=`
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
</div>`,document.body.appendChild(n);const i=document.getElementById("tut-slide-title"),a=document.getElementById("tut-slide-body"),o=document.getElementById("tut-dots"),r=document.getElementById("tut-prev"),c=document.getElementById("tut-next"),d=document.getElementById("tut-skip");function p(){o.innerHTML="",x.forEach((C,h)=>{const $=document.createElement("span");$.className="tut-dot"+(h===e?" tut-dot-active":""),$.addEventListener("click",()=>{e=h,y()}),o.appendChild($)})}function y(){const C=x[e];i.textContent=C.title,a.innerHTML=C.body,r.style.visibility=e===0?"hidden":"visible";const h=e===x.length-1;c.textContent=h?"開始遊戲 →":"下一頁 →",c.className="btn tut-next"+(h?" tut-next-final":""),p()}function w(){localStorage.setItem(k,"1"),n.style.opacity="0",n.style.transition="opacity 0.3s ease",setTimeout(()=>{n.remove(),t()},300)}c.addEventListener("click",()=>{e<x.length-1?(e++,y()):w()}),r.addEventListener("click",()=>{e>0&&(e--,y())}),d.addEventListener("click",w),document.addEventListener("keydown",function C(h){if(!document.getElementById("tutorial-overlay")){document.removeEventListener("keydown",C);return}(h.key==="ArrowRight"||h.key==="Enter")&&c.click(),h.key==="ArrowLeft"&&r.click(),h.key==="Escape"&&d.click()}),y()})}const{DISSATISFACTION:v,SUSPICION:E,INDULGE:f,CONQUEST:b,EXTRAVAGANCE:L,KILLING:P}=D;let T=0,l=null;function N(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br>")}function z(s,t,e){const n=t.getNpcs();return s.recruitedNpcs.some(i=>{var o;const a=n[i];return!a||s.npcUsed.includes(i)||a.death_flag&&s.flags[a.death_flag]?!1:((o=a.cancels)==null?void 0:o.includes(e))??!1})}function F(s,t,e,n){var i,a;return t===f?!0:t===L?!e&&n.includes(v):e?!1:t===E?((i=s.cancels)==null?void 0:i.includes("suspicion"))??!1:t===v?((a=s.cancels)==null?void 0:a.includes("dissatisfaction"))??!1:!1}function u(s){const t=s.getState();if(!document.getElementById("app-root")){W(t,s),T=t.log.length;return}V(t),H(t),M(t,s),U(t,s),B(t,s)}function W(s,t){const e=document.getElementById("root");e.innerHTML="",e.id="app-root",e.appendChild(K(s));const n=document.createElement("div");n.id="app-body",n.innerHTML=`
        <div id="app-log-col">
            <div id="app-log"><div class="log-content" id="log-content"></div></div>
            <div id="app-main"></div>
        </div>
        <div id="app-side">
            <div id="app-hand-wrap">
                <div class="panel-label">手　牌</div>
                <div id="app-hand"></div>
            </div>
            <div id="app-npc-wrap">
                <div class="panel-label">人物陣容</div>
                <div id="app-npc"></div>
            </div>
        </div>
    `,e.appendChild(n),H(s),M(s,t),U(s,t),B(s,t)}function K(s){const t=document.createElement("div");return t.id="app-header",t.innerHTML=O(s),t.addEventListener("click",e=>{e.target.closest(".hdr-tut-btn")&&q(!0)}),t}function V(s){const t=document.getElementById("app-header");t&&(t.innerHTML=O(s))}function O(s){const t=s.hand.filter(r=>r===v).length,e=s.hand.filter(r=>r===E).length,n=s.counters.authority??0,a={1:"周瑜",2:"魯肅",3:"呂蒙",4:"陸遜"}[s.generation]??`第${s.generation}代`,o=s.currentLocation?`　·　${s.currentLocation}`:"";return`
        <div class="hdr-left">
            <span class="hdr-title">吳侯的遊戲</span>
            <span class="hdr-char">${a}${o}</span>
        </div>
        <div class="hdr-stats">
            <button class="btn hdr-tut-btn" title="重新觀看新手教程">？教程</button>
            <div class="stat ${t>=2?"stat-warn":""}">
                <span class="stat-l">不滿</span><span class="stat-v">${t}/3</span>
            </div>
            <div class="stat ${e>=5?"stat-warn":""}">
                <span class="stat-l">猜忌</span><span class="stat-v">${e}/7</span>
            </div>
            <div class="stat">
                <span class="stat-l">權勢</span><span class="stat-v">${n}</span>
            </div>
            <div class="stat">
                <span class="stat-l">第</span><span class="stat-v">${s.round}</span><span class="stat-l">日</span>
            </div>
        </div>
    `}function H(s){const t=document.getElementById("log-content");if(t){for(let e=T;e<s.log.length;e++){const n=s.log[e],i=document.createElement("div");i.className="log-line"+(n.startsWith("──")||n.startsWith("═")?" log-hdr":""),i.innerHTML=N(n),t.appendChild(i)}s.log.length>T&&(t.scrollTop=t.scrollHeight),T=s.log.length}}function M(s,t){const e=document.getElementById("app-main");if(e){if(s.phase==="over"&&s.ending){e.innerHTML=`
            <div class="ending">
                <div class="ending-title">【${s.ending.name}】</div>
                <div class="ending-sub">${s.ending.sub_name}</div>
                <div class="ending-body">${N(s.ending.text)}</div>
                <button class="btn btn-restart" onclick="location.reload()">重新開始</button>
            </div>
        `;return}if(s.pendingChoice){Q(e,s,t);return}if(s.phase==="idle"){s.currentLocation===null?X(e,t):e.innerHTML="";return}e.innerHTML=""}}function Q(s,t,e){s.innerHTML="";const n=t.pendingChoice;if(n.type==="confirm"){const i=n.data,a=document.createElement("div");a.className="choice-wrap",a.innerHTML=`<div class="choice-text">${N(i.text)}</div>`;const o=document.createElement("div");o.className="btn-row";const r=document.createElement("button");r.className="btn btn-yes",r.textContent=i.confirm_text,r.onclick=()=>{e.resolveConfirm(!0),u(e)};const c=document.createElement("button");c.className="btn btn-no",c.textContent=i.cancel_text,c.onclick=()=>{e.resolveConfirm(!1),u(e)},o.appendChild(r),o.appendChild(c),a.appendChild(o),s.appendChild(a);return}if(n.type==="option"){const i=n.data,a=document.createElement("div");a.className="choice-wrap",a.innerHTML=`<div class="choice-text">${N(i.text)}</div>`;const o=document.createElement("div");o.className="btn-col";for(const r of i.items){const c=document.createElement("button");c.className="btn btn-opt"+(r.warning?" btn-warn":""),c.innerHTML=N(r.text)+(r.warning?`<br><small class="warn-txt">${r.warning}</small>`:""),c.onclick=()=>{e.resolveOption(r.tag),u(e)},o.appendChild(c)}a.appendChild(o),s.appendChild(a)}}function X(s,t){const e=t.getLocations();s.innerHTML="";const n=document.createElement("div");n.className="loc-prompt",n.textContent="選擇前往的地點",s.appendChild(n);const i=document.createElement("div");i.className="loc-grid";for(const a of Object.values(e))i.appendChild(Z(a,t));s.appendChild(i)}function Z(s,t){const e=document.createElement("div");return e.className="loc-card",e.style.setProperty("--loc-bg",s.bg),e.innerHTML=`
        <div class="loc-icon">${s.icon}</div>
        <div class="loc-name">${s.name}</div>
        <div class="loc-sub">${s.subtitle}</div>
        <div class="loc-desc">${s.description}</div>
        <div class="loc-hint">${s.hint}</div>
    `,e.addEventListener("click",()=>{const n=document.getElementById("app-root");n.classList.add("scene-out"),setTimeout(()=>{t.goToLocation(s.id),u(t),n.classList.remove("scene-out"),n.classList.add("scene-in"),setTimeout(()=>n.classList.remove("scene-in"),400)},250)}),e}function U(s,t){const e=document.getElementById("app-hand");if(!e)return;if(e.innerHTML="",s.hand.length===0){e.innerHTML='<div class="empty-msg">（手牌為空）</div>';return}const n=new Map;for(const a of s.hand)n.set(a,(n.get(a)??0)+1);const i=s.phase==="idle";for(const[a,o]of n.entries()){const r=t.getCardDef(a);r&&e.appendChild(J(r,o,a,i,s,t))}i&&s.hand.includes(b)&&e.appendChild(Y(t))}function J(s,t,e,n,i,a){const o=document.createElement("div");o.className=`pcard pcard-${s.type}${s.disabled?" pcard-disabled":""}`,s.resource&&(o.classList.add("pcard-artwork"),o.style.setProperty("--card-img",`url('/${s.resource}.png')`));const r={[b]:"⚔",[f]:"🍷",[L]:"💰",[P]:"🗡",[E]:"⚠",[v]:"👁"},c=t>1||s.type==="func_card"||s.type==="negative";return o.innerHTML=`
        <div class="pcard-sym">${r[e]??"◈"}</div>
        <div class="pcard-name">${s.name}${c?`<span class="pcard-cnt"> ×${t}</span>`:""}</div>
        <div class="pcard-sub">${s.title}</div>
        <div class="pcard-txt">${s.text}</div>
    `,!n||s.disabled||(e===E&&z(i,a,"suspicion")&&j(o,E,'[data-cancels*="suspicion"]',"拖放到金階人物以消解猜忌"),e===v&&z(i,a,"dissatisfaction")&&j(o,v,'[data-cancels*="dissatisfaction"]',"拖放到銀/金階人物以消解不滿"),e===f&&i.hand.includes(E)&&(o.draggable=!0,o.classList.add("pcard-drag"),o.title="拖放至孫權（人物欄頂端）：消除一張大猜忌。拖至其他人物：孫權震怒，爆發七張大猜忌！",o.addEventListener("dragstart",d=>{l=f,d.dataTransfer.setData("cardId",String(f)),d.dataTransfer.effectAllowed="move",setTimeout(()=>{var p;o.classList.add("pcard-dragging"),(p=document.querySelector(".sunquan-zone"))==null||p.classList.add("drop-glow"),document.querySelectorAll("[data-npc-drop]").forEach(y=>y.classList.add("drop-glow","drop-danger")),document.body.classList.add("indulge-dragging")},0)}),o.addEventListener("dragend",()=>{l=null,o.classList.remove("pcard-dragging"),document.querySelectorAll(".drop-glow, .drop-over, .drop-danger").forEach(d=>{d.classList.remove("drop-glow","drop-over","drop-danger")}),document.body.classList.remove("indulge-dragging")})),e===L&&i.hand.includes(v)&&j(o,L,"[data-npc-drop]","拖放到人物身上：以金銀消除一張不滿"),e===b&&j(o,b,".conquest-zone","拖放至「拓疆」區域：權勢+1")),o}function j(s,t,e,n){s.draggable=!0,s.classList.add("pcard-drag"),s.title=n,s.addEventListener("dragstart",i=>{l=t,i.dataTransfer.setData("cardId",String(t)),i.dataTransfer.effectAllowed="move",setTimeout(()=>{s.classList.add("pcard-dragging"),document.querySelectorAll(e).forEach(a=>a.classList.add("drop-glow"))},0)}),s.addEventListener("dragend",()=>{l=null,s.classList.remove("pcard-dragging"),document.querySelectorAll(".drop-glow, .drop-over").forEach(i=>{i.classList.remove("drop-glow","drop-over")})})}function Y(s){const t=document.createElement("div");return t.className="conquest-zone",t.innerHTML='<div class="cz-icon">⚔</div><div class="cz-txt">拖放征服牌<br>權勢 +1</div>',t.addEventListener("dragover",e=>{l===b&&(e.preventDefault(),t.classList.add("drop-over"))}),t.addEventListener("dragleave",()=>t.classList.remove("drop-over")),t.addEventListener("drop",e=>{e.preventDefault(),t.classList.remove("drop-over","drop-glow"),(l??Number(e.dataTransfer.getData("cardId")))===b&&(s.useConquestCard(),u(s))}),t}function tt(s,t){const e=document.createElement("div");return e.className="sunquan-zone",e.title=`江東之主，你的主公。喜怒無常，疑心深重，又對你有著某種說不清道不明的執念。

【縱欲牌】唯一合法目標——拖放縱欲牌至此消除一張大猜忌。`,e.innerHTML=`
        <div class="sq-icon">👑</div>
        <div class="sq-info">
            <div class="sq-name">孫　權 <span class="sq-sub">吳侯・江東之主</span></div>
            <div class="sq-desc">喜怒無常，疑心深重，對你有著說不清的執念</div>
        </div>`,t&&(e.addEventListener("dragover",n=>{l===f&&(n.preventDefault(),e.classList.add("drop-over"))}),e.addEventListener("dragleave",()=>e.classList.remove("drop-over")),e.addEventListener("drop",n=>{n.preventDefault(),e.classList.remove("drop-over","drop-glow"),(l??Number(n.dataTransfer.getData("cardId")))===f&&(s.useIndulgeCard(),u(s))})),e}function B(s,t){const e=document.getElementById("app-npc");if(!e)return;e.innerHTML="",e.appendChild(tt(t,s.phase==="idle"));const n=t.getNpcs(),i=s.recruitedNpcs;if(i.length===0){e.appendChild(Object.assign(document.createElement("div"),{className:"empty-msg",textContent:"尚無人物"}));return}for(const a of i){const o=n[a];if(!o||o.death_flag&&s.flags[o.death_flag])continue;const r=s.npcUsed.includes(a);e.appendChild(et(o,r,s,t))}}function et(s,t,e,n){var r;const i=document.createElement("div"),a={bronze:"銅",silver:"銀",gold:"金"}[s.tier];i.className=`npc-card${t?" npc-used":""}`;const o=s.stats;return i.innerHTML=`
        <div class="npc-tier tier-${s.tier}">${a}</div>
        <div class="npc-icon">${s.icon}</div>
        <div class="npc-info">
            <div class="npc-name">${s.name}<span class="npc-title"> ${s.title}</span></div>
            <div class="npc-stats">
                <span title="武力">⚔${o.combat}</span>
                <span title="智謀">📜${o.wisdom}</span>
                <span title="忠誠">❤${o.loyalty}</span>
            </div>
        </div>
    `,t?i.title=`【${s.name}】今日已盡力，明日方可再出面。`:(i.title=s.description,i.setAttribute("data-npc-drop",s.id),(r=s.cancels)!=null&&r.length&&i.setAttribute("data-cancels",s.cancels.join(","))),e.phase==="idle"&&(i.addEventListener("dragover",c=>{l!=null&&F(s,l,t,e.hand)&&(c.preventDefault(),i.classList.add("drop-over"))}),i.addEventListener("dragleave",()=>i.classList.remove("drop-over")),i.addEventListener("drop",c=>{c.preventDefault(),i.classList.remove("drop-over","drop-glow");const d=l??Number(c.dataTransfer.getData("cardId"));d===f?(n.useIndulgeCard(s.id),u(n)):d===L?(n.useExtravaganceCard(s.id),u(n)):(d===E||d===v)&&(n.cancelViaNpc(s.id,d),u(n))})),i}async function _(s){const t=await fetch(s);if(!t.ok)throw new Error(`Failed to load ${s}: ${t.status}`);return t.json()}async function st(){const[s,t,e,n,i,a]=await Promise.all([_("/config/cards.json"),_("/config/tag.json"),_("/config/variable.json"),_("/config/over.json"),_("/config/npcs.json"),_("/config/locations.json")]),o=["E001_lingtang","E002_quanli_youxi","E003_tuixin_zhibo","E004_zhili_jiaye","E005_chibi","E006_nanjun","E007_suiquan_chat","E008_wuhou_caiji","E009_tianlun","E010_bingian","E011_kongming_lai","E012_kulou_huanggai","E013_pangтong","E014_jie_jinzhou","E015_meiren_ji","E016_zumu_gui","E017_moumian","E018_lianhuan_mao","E019_guamu","E020_yejing","E021_siqizhuyou","E022_ikea","E023_bingfa","E024_pingxing_jingzhou","E025_caochuan_jianjian","E026_ji_dongfeng","E027_cao_mi_xin","E028_huarong_dao","E029_jingzhou_yi_qi","E030_xi_chuan_zhi_ji","E031_peifu_ren","E032_xiao_qiao","E033_zhong_jian","E034_ba_qiu","E035_lushu_jiren","E037_dandao_fuhui","E038_sunquan_quanxue","E039_lushu_zhisi","E040_baiyi_dujiang","E041_guanyu_maicheng","E042_zhangyao_jian","E043_shufang_yedu","E044_jiufang_muyou","E045_kongming_ji_zhiyu","E046_jiang_shang_fenghuo","E047_zhiyu_zhongjian","E048_er_fen_tian_xia","E049_sunquan_huanfu","E050_san_jun_xian_duo","E051_liubei_ru_wu","E052_jiang_shang_jiaoling","E053_zhangjun_ye_wen","E054_jiusi_outing","E055_ling_tong_bao_yuan","E056_chibi_hou_jin","E057_nanjun_jiu_zhan","E058_qinggong_jiuguan","E059_jiulou_muyin","E060_xizhen_yemou","E061_nanjun_chul_ling","E062_gong_zhong_wu_shi","E063_shufang_yezhu","E064_jingzhou_tuji","E065_nanjun_jiushuo","E066_jingzhou_chuanyan","E067_jiuguan_yanshui","E068_kongxian_yidu","E069_jiang_bian_xun_zhan","E070_yiling_qianxi","E071_gong_zhong_xi_ri","E072_jiupu_huaijiu","E073_zhanzhong_wenzhuang","E074_gong_zhong_yi_jian","E075_jiuguan_laoke","E076_zhanzhong_zili","E077_zhanzhong_qingcheng","E078_gong_zhong_wan_nian","E079_shuishi_dianjiao","E080_shenye_yutu","E081_qingbao_zhengli","E082_anjian_jiushi","E083_dengxia_tumou","E084_ziyan_xishu","E085_ye_du_bingfa","E086_xingye_mouan","E087_shifang_luanxiang","E088_jiusi_yingxiong","E089_sheng_hou_shifang","E090_jingzhou_jiuke","E091_xinglu_nan"],r=await Promise.all(o.map(p=>_(`/config/event/${p}.json`))),c={};for(const p of r)c[p.id]=p;const d=new G(s,c,n,e,i,a);u(d),d.onChange(()=>u(d)),await q(),d.start()}st().catch(s=>{document.body.innerHTML=`<div style="padding:40px;color:#c04040;font-family:monospace">
        <div>載入失敗</div><pre>${s}</pre>
    </div>`});
