import {timeout} from '../../support/test-utils';

// O popup de teste fica aberto entre os testes e guarda a aba ativa de quando
// recebeu dados pela última vez. Como o painel age sobre o site da aba ativa,
// uma mudança de configuração sem efeito (escolher Ligado, o modo padrão)
// faz o background reenviar os dados com a aba atual.
export async function syncPopupWithActiveTab(): Promise<void> {
    await popupUtils.click('[data-site-mode="on"]');
    await timeout(400);
}
