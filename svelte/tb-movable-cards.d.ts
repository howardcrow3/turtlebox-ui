export function readCards<K extends string>(key: string, usual: readonly K[]): K[];
export function keepCards(key: string, order: readonly string[]): void;
export function withHidden<K extends string>(all: K[], shown: K[]): K[];
export function moveCard<K extends string>(order: K[], key: K, to: number): K[];
export function landing<K extends string>(order: K[], key: K, y: number, boxes: Partial<Record<K, { top: number; bottom: number }>>): number;
