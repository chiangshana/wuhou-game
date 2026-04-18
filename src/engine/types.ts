export const CARD_IDS = {
    DISSATISFACTION: 4000001,
    SUSPICION: 4000002,
    INDULGE: 3000004,
    CONQUEST: 3000001,
    EXTRAVAGANCE: 3000002,
    KILLING: 3000003,
} as const;

export type ConfirmData = { text: string; confirm_text: string; cancel_text: string; icon?: string };
export type OptionItem = { text: string; tag: string; warning?: string; require_wisdom?: number; require_charm?: number; require_physique?: number };
export type OptionData = { text: string; icon?: string; items: Array<OptionItem> };

export interface TagDef {
    id: number;
    name: string;
    code: string;
    type: 'stat' | 'buff' | 'debuff' | 'special' | 'identity';
    text: string;
    can_add: 0 | 1;
    can_visible: 0 | 1;
    can_inherit: 0 | 1;
    can_negative_and_zero: 0 | 1;
}

export interface CardDef {
    id: number;
    name: string;
    title: string;
    text: string;
    type: 'char' | 'func_card' | 'negative' | 'equip';
    rare: 1 | 2 | 3;
    resource: string;
    tag: Record<string, number>;
    equips?: string[];
    card_vanishing?: 0 | 1;
    is_only?: 0 | 1;
    disabled?: 0 | 1;
    use_target?: string;
    stack_limit?: number;
    on_max_stack?: { remove_self: 1; add_card: number };
    use_condition?: Record<string, number>;
}

export interface CounterDef {
    name: string;
    max: number;
    on_max?: string;
    initial?: number;
}

export interface VariableConfig {
    configVersion: number;
    counters: Record<string, CounterDef>;
    flags: Record<string, boolean>;
    generation_map: Record<string, { char_id: number; name: string }>;
}

export interface EventSettlementAction {
    prompt?: string;
    confirm?: {
        text: string;
        icon?: string;
        confirm_text: string;
        cancel_text: string;
    };
    option?: {
        text: string;
        icon?: string;
        items: Array<OptionItem>;
    };
    cases?: Record<string, EventEffect>;
    success?: EventEffect;
    failed?: EventEffect;
    event_on?: string[];
    add_card?: number | number[];
    rite?: string;
    sub_option?: {
        text: string;
        items: Array<{ text: string; tag: string; warning?: string }>;
    };
}

export interface EventEffect {
    prompt?: string;
    add_card?: number | number[];
    remove_card?: number | number[];
    slander_tick?: number;
    physique_cost?: number;
    tips_text?: string;
    event_on?: string[];
    remove_suspicion?: number;
    remove_dissatisfaction?: number;
    set_flag?: Record<string, boolean>;
    generation_up?: boolean;
    recruit_npc?: string;
    [key: `counter+${string}`]: number | undefined;
    [key: `counter-${string}`]: number | undefined;
}

export interface EventSettlement {
    tips_text: string;
    action: EventSettlementAction;
}

export interface EventDef {
    id: string;
    name: string;
    text: string;
    is_replay: 0 | 1;
    auto_start: boolean;
    start_trigger: boolean;
    on: Record<string, number>;
    condition: Record<string, unknown>;
    settlement: EventSettlement[];
    location?: string;
}

export interface NpcDef {
    id: string;
    name: string;
    title: string;
    icon: string;
    description: string;
    stats: { combat: number; wisdom: number; loyalty: number };
    tier: 'bronze' | 'silver' | 'gold';
    cancels?: Array<'suspicion' | 'dissatisfaction'>;
    recruit_round?: number;
    recruit_location?: string;
    death_flag?: string;
    location_bonus?: string;
    generation_min?: number;
}

export interface LocationDef {
    id: string;
    name: string;
    subtitle: string;
    icon: string;
    description: string;
    bg: string;
    hint: string;
}

export interface EndingDef {
    name: string;
    sub_name: string;
    text: string;
    narrative?: string;
    condition: Record<string, unknown>;
    locked?: boolean;
    bg: string;
    unlock_gallery: string | null;
}

export interface GameState {
    round: number;
    generation: number;
    hand: number[];
    counters: Record<string, number>;
    flags: Record<string, boolean>;
    activeEvents: string[];
    log: string[];
    phase: 'event' | 'idle' | 'over';
    currentEvent: EventDef | null;
    currentSettlementIndex: number;
    pendingChoice: PendingChoice | null;
    ending: EndingDef | null;
    currentLocation: string | null;
    recruitedNpcs: string[];
    npcUsed: string[];
}

export interface PendingChoice {
    type: 'confirm' | 'option';
    data: ConfirmData | OptionData;
    settlementAction: EventSettlementAction;
}
