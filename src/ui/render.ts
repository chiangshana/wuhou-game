import type { GameState, CardDef, ConfirmData, OptionData, LocationDef, NpcDef } from '../engine/types.js';
import { CARD_IDS } from '../engine/types.js';
import type { GameEngine } from '../engine/GameEngine.js';
import { showTutorial } from './tutorial.js';

const { DISSATISFACTION, SUSPICION, INDULGE, CONQUEST, EXTRAVAGANCE, KILLING } = CARD_IDS;

let lastLogLength = 0;
let draggingCardId: number | null = null;
let prevDissCount = 0;
let prevSuspCount = 0;
let cgTimer: ReturnType<typeof setTimeout> | null = null;

function showCgFlash(src: string) {
    const overlay = document.getElementById('cg-overlay');
    const img = document.getElementById('cg-overlay-img') as HTMLImageElement | null;
    if (!overlay || !img) return;
    if (cgTimer) clearTimeout(cgTimer);
    img.src = src;
    overlay.classList.add('active');
    cgTimer = setTimeout(hideCgOverlay, 2000);
    overlay.onclick = () => { if (cgTimer) clearTimeout(cgTimer); hideCgOverlay(); };
}

function hideCgOverlay() {
    document.getElementById('cg-overlay')?.classList.remove('active');
    cgTimer = null;
}

// ── Helpers ────────────────────────────────────────────────────

function escHtml(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
}

/** Returns true if at least one non-used NPC can cancel this card type */
function hasEligibleNpc(state: GameState, engine: GameEngine, cardType: 'suspicion' | 'dissatisfaction'): boolean {
    const allNpcs = engine.getNpcs();
    return state.recruitedNpcs.some(id => {
        const npc = allNpcs[id];
        if (!npc || state.npcUsed.includes(id)) return false;
        if (npc.death_flag && state.flags[npc.death_flag]) return false;
        return npc.cancels?.includes(cardType) ?? false;
    });
}

/** Returns true if this NPC can accept the dragged card right now */
function canNpcAcceptDrag(npc: NpcDef, cardId: number, isUsed: boolean, hand: number[]): boolean {
    if (cardId === INDULGE)      return true;  // 縱欲牌可拖至任何人物——但孫權以外會爆七張主公的猜忌
    if (cardId === EXTRAVAGANCE) return !isUsed && hand.includes(DISSATISFACTION);
    if (isUsed) return false;
    if (cardId === SUSPICION)      return npc.cancels?.includes('suspicion') ?? false;
    if (cardId === DISSATISFACTION) return npc.cancels?.includes('dissatisfaction') ?? false;
    return false;
}

// ── Main render entry ─────────────────────────────────────────

export function renderUI(engine: GameEngine) {
    const state = engine.getState();

    if (!document.getElementById('app-root')) {
        buildDOM(state, engine);
        lastLogLength = state.log.length;
        return;
    }

    updateHeader(state);
    appendNewLogs(state);
    updateMainArea(state, engine);
    updateHand(state, engine);
    updateNpcPanel(state, engine);

    const newDiss = state.hand.filter(c => c === DISSATISFACTION).length;
    const newSusp = state.hand.filter(c => c === SUSPICION).length;
    if (newDiss > prevDissCount) showCgFlash('/cards/neg_dissatisfaction.png');
    else if (newSusp > prevSuspCount) showCgFlash('/cards/neg_suspicion.png');
    prevDissCount = newDiss;
    prevSuspCount = newSusp;
}

// ── Initial DOM Build ─────────────────────────────────────────

function buildDOM(state: GameState, engine: GameEngine) {
    prevDissCount = 0;
    prevSuspCount = 0;
    const root = document.getElementById('root')!;
    root.innerHTML = '';
    root.id = 'app-root';

    root.appendChild(buildHeader(state));

    const body = document.createElement('div');
    body.id = 'app-body';
    body.innerHTML = `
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
    `;
    root.appendChild(body);

    appendNewLogs(state);
    updateMainArea(state, engine);
    updateHand(state, engine);
    updateNpcPanel(state, engine);
}

// ── Header ────────────────────────────────────────────────────

function buildHeader(state: GameState): HTMLElement {
    const el = document.createElement('div');
    el.id = 'app-header';
    el.innerHTML = headerHTML(state);
    // Event delegation — button survives innerHTML re-renders inside updateHeader
    el.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('.hdr-tut-btn')) {
            showTutorial(true);
        }
    });
    return el;
}

function updateHeader(state: GameState) {
    const el = document.getElementById('app-header');
    if (el) el.innerHTML = headerHTML(state);
}

function headerHTML(state: GameState): string {
    const diss = state.hand.filter(c => c === DISSATISFACTION).length;
    const susp = state.hand.filter(c => c === SUSPICION).length;
    const auth = state.counters['authority'] ?? 0;
    const slander = state.counters['slander'] ?? 0;
    const physique = state.counters['physique'] ?? 0;
    const charm = state.counters['charm'] ?? 0;
    const wisdom = state.counters['wisdom'] ?? 0;
    const genNames: Record<number, string> = { 1: '周瑜', 2: '魯肅', 3: '呂蒙', 4: '陸遜' };
    const charName = genNames[state.generation] ?? `第${state.generation}代`;
    const locName = state.currentLocation ? `　·　${state.currentLocation}` : '';
    return `
        <div class="hdr-left">
            <span class="hdr-title">吳侯的遊戲</span>
            <span class="hdr-char">${charName}${locName}</span>
        </div>
        <div class="hdr-stats">
            <button class="btn hdr-tut-btn" title="重新觀看新手教程">？教程</button>
            <div class="stat ${slander >= 3 ? 'stat-warn' : ''}" title="讒言：每積累5點自動轉化為一張【吳侯的不滿】。魅力越高，讒言增速越慢。">
                <span class="stat-l">讒言</span><span class="stat-v">${slander}/5</span>
            </div>
            <div class="stat ${diss >= 2 ? 'stat-warn' : ''}" title="吳侯的不滿：滿3張自動合成一張【主公的猜忌】。使用人物消除需消耗1點權勢。">
                <span class="stat-l">不滿</span><span class="stat-v">${diss}/3</span>
            </div>
            <div class="stat ${susp >= 5 ? 'stat-warn' : ''}" title="主公的猜忌：滿7張觸發【兵諫】——局勢失控，遊戲結束。使用人物消除需消耗2點權勢。">
                <span class="stat-l">猜忌</span><span class="stat-v">${susp}/7</span>
            </div>
            <div class="stat ${physique <= 1 ? 'stat-warn' : ''}" title="體魄：武力與耐力，軍事行動的基礎。歸零時強行出征將引發舊傷，自動積累不滿。">
                <span class="stat-l">體魄</span><span class="stat-v">${physique}/10</span>
            </div>
            <div class="stat" title="魅力：影響他人的能力，外交與懷柔的根基。魅力每4點降低1點讒言增速。">
                <span class="stat-l">魅力</span><span class="stat-v">${charm}</span>
            </div>
            <div class="stat" title="智謀：謀略與洞察，運籌帷幄之根本。達到門檻可解鎖隱藏選項，看穿孫權的真實意圖。">
                <span class="stat-l">智謀</span><span class="stat-v">${wisdom}</span>
            </div>
            <div class="stat" title="權勢：在江東的聲名與影響力。過高（≥7）時孫權每回合自動增加猜忌——功高震主。消除負面牌時消耗。">
                <span class="stat-l">權勢</span><span class="stat-v">${auth}</span>
            </div>
            <div class="stat">
                <span class="stat-l">第</span><span class="stat-v">${state.round}</span><span class="stat-l">日</span>
            </div>
        </div>
    `;
}

// ── Log ───────────────────────────────────────────────────────

function appendNewLogs(state: GameState) {
    const logEl = document.getElementById('log-content');
    if (!logEl) return;
    for (let i = lastLogLength; i < state.log.length; i++) {
        const line = state.log[i];
        const div = document.createElement('div');
        div.className = 'log-line' + (line.startsWith('──') || line.startsWith('═') ? ' log-hdr' : '');
        div.innerHTML = escHtml(line);
        logEl.appendChild(div);
    }
    if (state.log.length > lastLogLength) logEl.scrollTop = logEl.scrollHeight;
    lastLogLength = state.log.length;
}

// ── Main area (location select / choices / ending) ────────────

function updateMainArea(state: GameState, engine: GameEngine) {
    const el = document.getElementById('app-main');
    if (!el) return;

    if (state.phase === 'over' && state.ending) {
        const narrativeHTML = state.ending.narrative
            ? `<div class="ending-narrative">${escHtml(state.ending.narrative)}</div><div class="ending-hr"></div>`
            : '';
        el.innerHTML = `
            <div class="ending">
                ${narrativeHTML}
                <div class="ending-title">【${state.ending.name}】</div>
                <div class="ending-sub">${state.ending.sub_name}</div>
                <div class="ending-body">${escHtml(state.ending.text)}</div>
                <button class="btn btn-restart" onclick="location.reload()">重新開始</button>
            </div>
        `;
        return;
    }

    if (state.pendingChoice) {
        renderChoiceArea(el, state, engine);
        return;
    }

    if (state.phase === 'idle') {
        if (state.currentLocation === null) {
            renderLocationSelect(el, engine);
        } else {
            el.innerHTML = '';
        }
        return;
    }

    el.innerHTML = '';
}

function renderChoiceArea(el: HTMLElement, state: GameState, engine: GameEngine) {
    el.innerHTML = '';
    const choice = state.pendingChoice!;

    if (choice.type === 'confirm') {
        const data = choice.data as ConfirmData;
        const wrap = document.createElement('div');
        wrap.className = 'choice-wrap';
        wrap.innerHTML = `<div class="choice-text">${escHtml(data.text)}</div>`;
        const row = document.createElement('div');
        row.className = 'btn-row';
        const yes = document.createElement('button');
        yes.className = 'btn btn-yes';
        yes.textContent = data.confirm_text;
        yes.onclick = () => { engine.resolveConfirm(true); renderUI(engine); };
        const no = document.createElement('button');
        no.className = 'btn btn-no';
        no.textContent = data.cancel_text;
        no.onclick = () => { engine.resolveConfirm(false); renderUI(engine); };
        row.appendChild(yes);
        row.appendChild(no);
        wrap.appendChild(row);
        el.appendChild(wrap);
        return;
    }

    if (choice.type === 'option') {
        const data = choice.data as OptionData;
        const wrap = document.createElement('div');
        wrap.className = 'choice-wrap';
        wrap.innerHTML = `<div class="choice-text">${escHtml(data.text)}</div>`;
        const col = document.createElement('div');
        col.className = 'btn-col';
        for (const item of data.items) {
            const btn = document.createElement('button');
            btn.className = 'btn btn-opt' + (item.warning ? ' btn-warn' : '');
            btn.innerHTML = escHtml(item.text) + (item.warning ? `<br><small class="warn-txt">${item.warning}</small>` : '');
            btn.onclick = () => { engine.resolveOption(item.tag); renderUI(engine); };
            col.appendChild(btn);
        }
        wrap.appendChild(col);
        el.appendChild(wrap);
    }
}

// ── Location selection screen ─────────────────────────────────

function renderLocationSelect(el: HTMLElement, engine: GameEngine) {
    const locs = engine.getLocations();
    el.innerHTML = '';

    const title = document.createElement('div');
    title.className = 'loc-prompt';
    title.textContent = '選擇前往的地點';
    el.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'loc-grid';

    for (const loc of Object.values(locs)) {
        grid.appendChild(buildLocCard(loc, engine));
    }

    el.appendChild(grid);
}

function buildLocCard(loc: LocationDef, engine: GameEngine): HTMLElement {
    const card = document.createElement('div');
    card.className = 'loc-card';
    card.style.setProperty('--loc-bg', loc.bg);
    card.innerHTML = `
        <div class="loc-icon">${loc.icon}</div>
        <div class="loc-name">${loc.name}</div>
        <div class="loc-sub">${loc.subtitle}</div>
        <div class="loc-desc">${loc.description}</div>
        <div class="loc-hint">${loc.hint}</div>
    `;

    card.addEventListener('click', () => {
        const appRoot = document.getElementById('app-root')!;
        appRoot.classList.add('scene-out');
        setTimeout(() => {
            engine.goToLocation(loc.id);
            renderUI(engine);
            appRoot.classList.remove('scene-out');
            appRoot.classList.add('scene-in');
            setTimeout(() => appRoot.classList.remove('scene-in'), 400);
        }, 250);
    });

    return card;
}

// ── Hand (drag-and-drop cards) ────────────────────────────────

function updateHand(state: GameState, engine: GameEngine) {
    const el = document.getElementById('app-hand');
    if (!el) return;
    el.innerHTML = '';

    if (state.hand.length === 0) {
        el.innerHTML = '<div class="empty-msg">（手牌為空）</div>';
        return;
    }

    const grouped = new Map<number, number>();
    for (const id of state.hand) grouped.set(id, (grouped.get(id) ?? 0) + 1);

    const isIdle = state.phase === 'idle';

    // Sort: 讒言 escalation chain first (不滿→猜忌), then functional cards
    const HAND_ORDER = [DISSATISFACTION, SUSPICION, KILLING, EXTRAVAGANCE, CONQUEST, INDULGE];
    const sorted = [...grouped.entries()].sort((a, b) => {
        const ai = HAND_ORDER.indexOf(a[0] as typeof HAND_ORDER[0]);
        const bi = HAND_ORDER.indexOf(b[0] as typeof HAND_ORDER[0]);
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });

    for (const [id, count] of sorted) {
        const card = engine.getCardDef(id);
        if (!card) continue;
        el.appendChild(buildCardEl(card, count, id, isIdle, state, engine));
    }

    if (isIdle && state.hand.includes(CONQUEST)) {
        el.appendChild(buildConquestZone(engine));
    }
}

function buildCardEl(card: CardDef, count: number, id: number, isIdle: boolean, state: GameState, engine: GameEngine): HTMLElement {
    const el = document.createElement('div');
    el.className = `pcard pcard-${card.type}${card.disabled ? ' pcard-disabled' : ''}`;

    const sym: Record<number, string> = {
        [CONQUEST]: '⚔', [INDULGE]: '🍷', [EXTRAVAGANCE]: '💰', [KILLING]: '🗡',
        [SUSPICION]: '⚠', [DISSATISFACTION]: '👁',
    };

    const showCount = count > 1 || card.type === 'func_card' || card.type === 'negative';
    el.innerHTML = `
        <div class="pcard-sym">${sym[id] ?? '◈'}</div>
        <div class="pcard-name">${card.name}${showCount ? `<span class="pcard-cnt"> ×${count}</span>` : ''}</div>
        <div class="pcard-sub">${card.title}</div>
        <div class="pcard-txt">${card.text}</div>
    `;

    if (!isIdle || card.disabled) return el;

    // 猜忌：拖放至金階人物
    if (id === SUSPICION && hasEligibleNpc(state, engine, 'suspicion')) {
        setupCardDrag(el, SUSPICION, '[data-cancels*="suspicion"]', '拖放到金階人物以消解猜忌');
    }

    // 不滿：拖放至銀/金階人物
    if (id === DISSATISFACTION && hasEligibleNpc(state, engine, 'dissatisfaction')) {
        setupCardDrag(el, DISSATISFACTION, '[data-cancels*="dissatisfaction"]', '拖放到銀/金階人物以消解不滿');
    }

    // 縱欲牌：僅第一世代（周瑜）可拖放；其他世代此道已封閉
    if (id === INDULGE && state.generation === 1) {
        el.draggable = true;
        el.classList.add('pcard-drag');
        el.title = '拖放至孫權（人物欄頂端）：消除一張主公的猜忌。拖至其他人物：孫權震怒，爆發七張主公的猜忌！';
        el.addEventListener('dragstart', (e) => {
            draggingCardId = INDULGE;
            e.dataTransfer!.setData('cardId', String(INDULGE));
            e.dataTransfer!.effectAllowed = 'move';
            setTimeout(() => {
                el.classList.add('pcard-dragging');
                document.querySelector('.sunquan-zone')?.classList.add('drop-glow');
                document.querySelectorAll('[data-npc-drop]').forEach(t => t.classList.add('drop-glow', 'drop-danger'));
                document.body.classList.add('indulge-dragging');
            }, 0);
        });
        el.addEventListener('dragend', () => {
            draggingCardId = null;
            el.classList.remove('pcard-dragging');
            document.querySelectorAll('.drop-glow, .drop-over, .drop-danger').forEach(t => {
                t.classList.remove('drop-glow', 'drop-over', 'drop-danger');
            });
            document.body.classList.remove('indulge-dragging');
        });
    }

    // 奢靡牌：拖放至任何人物（萬用消不滿，消耗此牌）
    if (id === EXTRAVAGANCE && state.hand.includes(DISSATISFACTION)) {
        setupCardDrag(el, EXTRAVAGANCE, '[data-npc-drop]', '拖放到人物身上：以金銀消除一張不滿');
    }

    // 征服牌：拖放至征服區
    if (id === CONQUEST) {
        setupCardDrag(el, CONQUEST, '.conquest-zone', '拖放至「拓疆」區域：權勢+1');
    }

    return el;
}

function setupCardDrag(el: HTMLElement, cardId: number, targetSelector: string, tooltip: string) {
    el.draggable = true;
    el.classList.add('pcard-drag');
    el.title = tooltip;

    el.addEventListener('dragstart', (e) => {
        draggingCardId = cardId;
        e.dataTransfer!.setData('cardId', String(cardId));
        e.dataTransfer!.effectAllowed = 'move';
        setTimeout(() => {
            el.classList.add('pcard-dragging');
            document.querySelectorAll(targetSelector).forEach(t => t.classList.add('drop-glow'));
        }, 0);
    });

    el.addEventListener('dragend', () => {
        draggingCardId = null;
        el.classList.remove('pcard-dragging');
        document.querySelectorAll('.drop-glow, .drop-over').forEach(t => {
            t.classList.remove('drop-glow', 'drop-over');
        });
    });
}

function buildConquestZone(engine: GameEngine): HTMLElement {
    const zone = document.createElement('div');
    zone.className = 'conquest-zone';
    zone.innerHTML = `<div class="cz-icon">⚔</div><div class="cz-txt">拖放征服牌<br>權勢 +1</div>`;
    zone.addEventListener('dragover', (e) => {
        if (draggingCardId === CONQUEST) { e.preventDefault(); zone.classList.add('drop-over'); }
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('drop-over'));
    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drop-over', 'drop-glow');
        if ((draggingCardId ?? Number(e.dataTransfer!.getData('cardId'))) === CONQUEST) {
            engine.useConquestCard();
            renderUI(engine);
        }
    });
    return zone;
}

// ── Sun Quan drop zone (permanent target for 縱欲牌) ────────────

function buildSunQuanZone(engine: GameEngine, isIdle: boolean): HTMLElement {
    const zone = document.createElement('div');
    zone.className = 'sunquan-zone';
    zone.title = '江東之主，你的主公。喜怒無常，疑心深重，又對你有著某種說不清道不明的執念。\n\n【縱欲牌】唯一合法目標——拖放縱欲牌至此消除一張主公的猜忌。';
    zone.innerHTML = `
        <div class="sq-icon">👑</div>
        <div class="sq-info">
            <div class="sq-name">孫　權 <span class="sq-sub">吳侯・江東之主</span></div>
            <div class="sq-desc">喜怒無常，疑心深重，對你有著說不清的執念</div>
        </div>`;

    if (isIdle) {
        zone.addEventListener('dragover', (e) => {
            if (draggingCardId === INDULGE) { e.preventDefault(); zone.classList.add('drop-over'); }
        });
        zone.addEventListener('dragleave', () => zone.classList.remove('drop-over'));
        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('drop-over', 'drop-glow');
            if ((draggingCardId ?? Number(e.dataTransfer!.getData('cardId'))) === INDULGE) {
                engine.useIndulgeCard();
                renderUI(engine);
            }
        });
    }

    return zone;
}

// ── NPC Panel ─────────────────────────────────────────────────

function updateNpcPanel(state: GameState, engine: GameEngine) {
    const el = document.getElementById('app-npc');
    if (!el) return;
    el.innerHTML = '';

    // Sun Quan zone is always visible at top; only droppable during idle phase
    el.appendChild(buildSunQuanZone(engine, state.phase === 'idle'));

    const allNpcs = engine.getNpcs();
    const recruited = state.recruitedNpcs;

    if (recruited.length === 0) {
        el.appendChild(Object.assign(document.createElement('div'), { className: 'empty-msg', textContent: '尚無人物' }));
        return;
    }

    for (const id of recruited) {
        const npc = allNpcs[id];
        if (!npc) continue;
        if (npc.death_flag && state.flags[npc.death_flag]) continue;
        const isUsed = state.npcUsed.includes(id);
        el.appendChild(buildNpcCard(npc, isUsed, state, engine));
    }
}

function buildNpcCard(npc: NpcDef, isUsed: boolean, state: GameState, engine: GameEngine): HTMLElement {
    const el = document.createElement('div');
    const tierLabel = { bronze: '銅', silver: '銀', gold: '金' }[npc.tier];
    el.className = `npc-card${isUsed ? ' npc-used' : ''}`;
    const s = npc.stats;
    el.innerHTML = `
        <div class="npc-tier tier-${npc.tier}">${tierLabel}</div>
        <div class="npc-icon">${npc.icon}</div>
        <div class="npc-info">
            <div class="npc-name">${npc.name}<span class="npc-title"> ${npc.title}</span></div>
            <div class="npc-stats">
                <span title="武力">⚔${s.combat}</span>
                <span title="智謀">📜${s.wisdom}</span>
                <span title="忠誠">❤${s.loyalty}</span>
            </div>
        </div>
    `;

    if (isUsed) {
        el.title = `【${npc.name}】今日已盡力，明日方可再出面。`;
    } else {
        el.title = npc.description;
        el.setAttribute('data-npc-drop', npc.id);
        if (npc.cancels?.length) {
            el.setAttribute('data-cancels', npc.cancels.join(','));
        }
    }

    if (state.phase === 'idle') {
        el.addEventListener('dragover', (e) => {
            if (draggingCardId == null) return;
            if (canNpcAcceptDrag(npc, draggingCardId, isUsed, state.hand)) {
                e.preventDefault();
                el.classList.add('drop-over');
            }
        });
        el.addEventListener('dragleave', () => el.classList.remove('drop-over'));
        el.addEventListener('drop', (e) => {
            e.preventDefault();
            el.classList.remove('drop-over', 'drop-glow');
            const src = draggingCardId ?? Number(e.dataTransfer!.getData('cardId'));
            if (src === INDULGE)            { engine.useIndulgeCard(npc.id);       renderUI(engine); }
            else if (src === EXTRAVAGANCE)  { engine.useExtravaganceCard(npc.id);  renderUI(engine); }
            else if (src === SUSPICION || src === DISSATISFACTION) {
                engine.cancelViaNpc(npc.id, src); renderUI(engine);
            }
        });
    }

    return el;
}
