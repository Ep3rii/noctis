// Em páginas pesadas o motor leva alguns segundos para (des)escurecer; sem
// retorno imediato o usuário clica de novo e desfaz o próprio clique.
// O pedido pendente é mostrado até o estado real alcançá-lo ou expirar.
export interface PendingMoonRequest {
    requestedDark: boolean;
    clickedAtMs: number;
}

export interface ShownSiteDarkness {
    isShownDark: boolean;
    isApplying: boolean;
}

export const PENDING_MOON_TIMEOUT_MS = 6000;

export function resolveShownSiteDarkness(isSiteDark: boolean, pendingRequest: PendingMoonRequest | null, nowMs: number = Date.now()): ShownSiteDarkness {
    if (!pendingRequest || pendingRequest.requestedDark === isSiteDark) {
        return {isShownDark: isSiteDark, isApplying: false};
    }
    if (nowMs - pendingRequest.clickedAtMs > PENDING_MOON_TIMEOUT_MS) {
        return {isShownDark: isSiteDark, isApplying: false};
    }
    return {isShownDark: pendingRequest.requestedDark, isApplying: true};
}
