// Tema provisório: ao ligar o Noctis numa página já carregada, o tema dinâmico
// leva centenas de ms para ser calculado (≈0,75 s no YouTube). O estilo
// provisório (darkreader--fallback) escurece a página na hora e o cálculo
// completo roda depois da próxima pintura; cleanFallbackStyle o remove ao fim.
export interface InterimThemeContext {
    // Só o content script pede; testes do motor chamam de forma síncrona.
    isInterimThemeAllowed: boolean;
    isFirstActivation: boolean;
    hasDocumentHead: boolean;
    documentReadyState: DocumentReadyState;
    isIFrame: boolean;
}

export function shouldShowInterimTheme(context: InterimThemeContext): boolean {
    return context.isInterimThemeAllowed &&
        context.isFirstActivation &&
        context.hasDocumentHead &&
        context.documentReadyState !== 'loading' &&
        !context.isIFrame;
}

// Abas ocultas não pintam e o requestAnimationFrame não dispara: sem este
// limite, o tema completo ficaria preso até a aba aparecer.
const MAX_WAIT_FOR_PAINT_MS = 100;

// Roda depois que o navegador pintar o quadro atual (rAF + tarefa seguinte),
// para o estilo provisório aparecer antes do cálculo pesado; ou após
// MAX_WAIT_FOR_PAINT_MS, o que vier primeiro. Devolve o cancelamento.
export function runAfterNextPaint(callback: () => void): () => void {
    let hasRun = false;
    let afterFrameTimeoutId: ReturnType<typeof setTimeout> | null = null;
    const runOnce = () => {
        if (hasRun) {
            return;
        }
        hasRun = true;
        cancel();
        callback();
    };
    const frameId = requestAnimationFrame(() => {
        afterFrameTimeoutId = setTimeout(runOnce, 0);
    });
    const maxWaitTimeoutId = setTimeout(runOnce, MAX_WAIT_FOR_PAINT_MS);
    function cancel(): void {
        cancelAnimationFrame(frameId);
        clearTimeout(maxWaitTimeoutId);
        if (afterFrameTimeoutId !== null) {
            clearTimeout(afterFrameTimeoutId);
        }
    }
    return () => {
        hasRun = true;
        cancel();
    };
}
