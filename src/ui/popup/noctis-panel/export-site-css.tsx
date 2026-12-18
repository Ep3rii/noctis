import {m} from 'malevic';

import type {MessageCStoUI, MessageUItoCS, TabInfo} from '../../../definitions';
import {getLocalMessage} from '../../../utils/locales';
import {MessageTypeCStoUI, MessageTypeUItoCS} from '../../../utils/message';
import {getURLHostOrProtocol} from '../../../utils/url';
import {saveFile} from '../../utils';

interface ExportSiteCSSButtonProps {
    activeTab: TabInfo;
}

function buildExportFileName(tabUrl: string): string {
    const safeHost = getURLHostOrProtocol(tabUrl).replace(/[^a-z0-9-]/g, '-');
    return `Noctis-${safeHost}.css`;
}

// O content script da página gera o CSS e responde por mensagem; documentId
// garante que a resposta é do mesmo documento que estava aberto no clique.
function requestSiteCSSExport(activeTab: TabInfo): void {
    const {id: tabId, documentId} = activeTab;
    if (!tabId || !documentId) {
        return;
    }
    const onExportResponse = ({type, data}: MessageCStoUI, sender: chrome.runtime.MessageSender) => {
        if (type !== MessageTypeCStoUI.EXPORT_CSS_RESPONSE || sender.tab?.id !== tabId || sender.documentId !== documentId) {
            return;
        }
        saveFile(buildExportFileName(sender.tab.url!), data);
        chrome.runtime.onMessage.removeListener(onExportResponse);
    };
    chrome.runtime.onMessage.addListener(onExportResponse);
    chrome.tabs.sendMessage<MessageUItoCS>(tabId, {type: MessageTypeUItoCS.EXPORT_CSS}, {frameId: 0, documentId});
}

export default function ExportSiteCSSButton({activeTab}: ExportSiteCSSButtonProps): Malevic.Child {
    return (
        <button class="panel-footer__action" onclick={() => requestSiteCSSExport(activeTab)}>
            {getLocalMessage('export_site_css')}
        </button>
    );
}
