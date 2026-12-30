export type DesignRule = 'save-button' | 'dialog' | 'inline-editor' | 'browser-box' | 'raw-colour' | 'outline' | 'capitals' | 'own-control' | 'own-menu' | 'search-hint';
export type DesignFinding = { rule: DesignRule; file: string; line: number; text: string };
export type DesignBaseline = Partial<Record<DesignRule, Record<string, number>>>;
export const RULES: Record<DesignRule, string>;
export function checkFile(file: string, source: string): DesignFinding[];
export function checkDesign(files: Record<string, string>): DesignFinding[];
export function countDesign(found: DesignFinding[]): DesignBaseline;
export function overBaseline(found: DesignFinding[], baseline?: DesignBaseline): DesignFinding[];
export function explainDesign(found: DesignFinding[]): string[];
