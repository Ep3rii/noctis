import {isURLInList} from '../utils/url';

// Decide quando uma aba recebe o tema após uma mudança de configuração.
// Só as abas visíveis são atualizadas na hora; as demais quando forem
// ativadas (TabManager.updateStaleFramesOfTab). Abas de sites que a mudança
// não toca (mudança só de um site) ficam como estão.
export type ThemeUpdateTiming = 'now' | 'when-activated' | 'skip';

export interface ThemeUpdateContext {
    // tab.active: aba visível na sua janela (cada janela tem uma).
    isTabActive: boolean;
    isAffectedByChange: boolean;
}

export function decideThemeUpdateTiming({isTabActive, isAffectedByChange}: ThemeUpdateContext): ThemeUpdateTiming {
    if (!isAffectedByChange) {
        return 'skip';
    }
    return isTabActive ? 'now' : 'when-activated';
}

// changedSitePatterns null = mudança global, que afeta todas as abas.
export function isTabAffectedByChange(tabURL: string, changedSitePatterns: readonly string[] | null): boolean {
    return changedSitePatterns === null || isURLInList(tabURL, [...changedSitePatterns]);
}

export function isFrameThemeStale(frameTimestamp: number, latestTimestamp: number): boolean {
    return frameTimestamp < latestTimestamp;
}
