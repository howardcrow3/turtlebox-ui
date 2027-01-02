export function sheetFocus(): { enter: (sheet: HTMLElement) => void; leave: (sheet: HTMLElement) => void };
export function dialogFocus(dialog: HTMLElement, first?: string): { destroy: () => void };
export function onTop(dialog: HTMLElement): boolean;
