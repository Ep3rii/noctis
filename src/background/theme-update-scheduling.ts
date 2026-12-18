// Decide quando uma aba recebe o tema após uma mudança de configuração.
// Recalcular o tema dinâmico de todas as abas a cada ajuste disputava CPU com
// a aba visível; agora só as abas visíveis são atualizadas na hora e as demais
// quando forem ativadas (TabManager.updateStaleFramesOfTab).
export type ThemeUpdateTiming = 'now' | 'when-activated' | 'skip';

export interface ThemeUpdateContext {
    // tab.active: aba visível na sua janela (cada janela tem uma).
    isTabActive: boolean;
    // Mudança que só afeta o site da aba ativa (interruptor do site).
    onlyUpdateActiveTab: boolean;
    isSameHostAsActiveTab: boolean;
}

export function decideThemeUpdateTiming({isTabActive, onlyUpdateActiveTab, isSameHostAsActiveTab}: ThemeUpdateContext): ThemeUpdateTiming {
    if (onlyUpdateActiveTab && !isSameHostAsActiveTab) {
        return 'skip';
    }
    return isTabActive ? 'now' : 'when-activated';
}

export function isFrameThemeStale(frameTimestamp: number, latestTimestamp: number): boolean {
    return frameTimestamp < latestTimestamp;
}
