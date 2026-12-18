import {isUrlOutsidePublicInternet} from '../../utils/public-internet-host';

const UNKNOWN_SENDER_ORIGIN_LABEL = 'origem desconhecida';

function parseRequestedUrl(requestedUrlText: string): URL | null {
    try {
        return new URL(requestedUrlText);
    } catch {
        return null;
    }
}

// Segunda barreira para pedidos FETCH vindos do content script: o background
// não confia só na checagem feita na página. senderOrigin deve vir do Chrome
// (sender.origin), nunca do conteúdo da mensagem.
// Retorna null quando o pedido pode seguir, ou o motivo da recusa.
export function findBackgroundFetchRejectionReason(requestedUrlText: string, senderOrigin: string | undefined): string | null {
    const requestedUrl = parseRequestedUrl(requestedUrlText);
    if (!requestedUrl) {
        return `Pedido de fetch recusado: URL inválida ${JSON.stringify(requestedUrlText)}; esperado um endereço absoluto.`;
    }
    if (senderOrigin && requestedUrl.origin === senderOrigin) {
        return null;
    }
    if (!isUrlOutsidePublicInternet(requestedUrl)) {
        return null;
    }
    const senderLabel = senderOrigin ?? UNKNOWN_SENDER_ORIGIN_LABEL;
    return `Pedido de fetch recusado: ${requestedUrl.origin} é de outra origem que ${senderLabel} e está fora da internet pública (esperado https, sem porta, host público).`;
}
