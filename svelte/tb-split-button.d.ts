// Types for js/tb-split-button.js (docs/SPLIT-BUTTON.md).
export interface SplitItem {
  label: string;
  /** A few words under the label. */
  hint?: string;
  /** A TbIcon name. */
  icon?: string;
  testid?: string;
  onpick: () => void;
}
export function menuMove(key: string, at: number, labels: string[]): number;
export function menuSide(buttonRight: number, menuWidth: number, roomLeft: number): 'start' | 'end';
