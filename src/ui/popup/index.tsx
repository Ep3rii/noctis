import {m} from 'malevic';
import {sync} from 'malevic/dom';

import type {ExtensionData, DebugMessageBGtoCS, DebugMessageBGtoUI} from '../../definitions';
import {DebugMessageTypeBGtoUI} from '../../utils/message';
import Connector from '../connect/connector';

import NoctisPanel from './noctis-panel/noctis-panel';
import {connectPopupTestBridge} from './popup-test-bridge';

declare const __DEBUG__: boolean;
declare const __TEST__: boolean;

function renderPanel(data: ExtensionData, connector: Connector): void {
    sync(document.body, <NoctisPanel data={data} actions={connector} />);
}

async function start(): Promise<void> {
    const connector = new Connector();
    window.addEventListener('unload', () => connector.disconnect());
    renderPanel(await connector.getData(), connector);
    connector.subscribeToChanges((data) => renderPanel(data, connector));
}

// Em builds de debug, recarrega o CSS ou a página quando o código muda.
function reloadOnDebugUpdates(): void {
    chrome.runtime.onMessage.addListener(({type}: DebugMessageBGtoCS | DebugMessageBGtoUI) => {
        if (type === DebugMessageTypeBGtoUI.CSS_UPDATE) {
            document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]').forEach((link) => {
                link.href = link.href.replace(/\?.*$/, `?nocache=${Date.now()}`);
            });
        }
        if (type === DebugMessageTypeBGtoUI.UPDATE) {
            location.reload();
        }
    });
}

window.addEventListener('load', start);

if (__DEBUG__) {
    reloadOnDebugUpdates();
}

if (__TEST__) {
    connectPopupTestBridge();
}
