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

// Roda depois que o navegador pintar o quadro atual (rAF + tarefa seguinte),
// para o estilo provisório aparecer antes do cálculo pesado. Devolve o cancelamento.
export function runAfterNextPaint(callback: () => void): () => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const frameId = requestAnimationFrame(() => {
        timeoutId = setTimeout(callback, 0);
    });
    return () => {
        cancelAnimationFrame(frameId);
        if (timeoutId !== null) {
            clearTimeout(timeoutId);
        }
    };
}
