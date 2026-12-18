import {m} from 'malevic';

import {getLocalMessage} from '../../../utils/locales';
import {ControlGroup, NavButton} from '../../controls';
import {openExtensionPage} from '../../utils';

async function openDevTools() {
    await openExtensionPage('devtools');
}

export function DevTools(): Malevic.Child {
    return (
        <ControlGroup>
            <ControlGroup.Control>
                <NavButton onClick={openDevTools} class="advanced__dev-tools-button">
                    🛠 {getLocalMessage('open_dev_tools')}
                </NavButton>
            </ControlGroup.Control>
            <ControlGroup.Description>
                Escreva correções de CSS para um site específico
            </ControlGroup.Description>
        </ControlGroup>
    );
}
