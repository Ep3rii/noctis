import {saveFile} from '../utils';

// Canal usado só pelos testes de ponta a ponta (tests/browser/environment.js):
// o ambiente de teste pede cliques, verificações e downloads pelo WebSocket.
const TEST_BRIDGE_URL = 'ws://localhost:8894';

interface PopupTestRequest {
    type: string;
    id: number;
    data: any;
}

type PopupTestResponder = (response: {id?: number; data?: any; error?: string}) => void;

// O elemento pode ainda não existir quando o pedido chega (o painel renderiza
// depois de receber os dados do background).
function whenElementExists(selector: string, onFound: (element: HTMLElement) => void): void {
    const element = document.querySelector<HTMLElement>(selector);
    if (element) {
        onFound(element);
        return;
    }
    requestIdleCallback(() => whenElementExists(selector, onFound), {timeout: 500});
}

function handlePopupTestRequest({type, id, data}: PopupTestRequest, respond: PopupTestResponder): void {
    if (type === 'popup-click') {
        whenElementExists(data, (element) => {
            element.click();
            respond({id});
        });
        return;
    }
    if (type === 'popup-exists') {
        whenElementExists(data, () => respond({id, data: true}));
        return;
    }
    if (type === 'popup-select') {
        whenElementExists(data.selector, (element) => {
            (element as HTMLSelectElement).value = data.value;
            element.dispatchEvent(new Event('change', {bubbles: true}));
            respond({id});
        });
        return;
    }
    if (type === 'popup-saveFile') {
        saveFile(data.name, data.content);
        respond({id});
    }
}

export function connectPopupTestBridge(): void {
    const socket = new WebSocket(TEST_BRIDGE_URL);
    const respond: PopupTestResponder = (response) => socket.send(JSON.stringify(response));
    socket.onopen = () => {
        socket.send(JSON.stringify({data: {type: 'popup', uuid: `ready-${document.location.pathname}`}, id: null}));
    };
    socket.onmessage = (event) => {
        try {
            handlePopupTestRequest(JSON.parse(event.data), respond);
        } catch (error) {
            respond({error: `Pedido de teste do popup inválido: ${String(error)}; recebido ${String(event.data).slice(0, 200)}`});
        }
    };
}
