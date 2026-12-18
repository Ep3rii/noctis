import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {Button, ControlGroup} from '../../controls';
import {saveFile} from '../../utils';

export function ExportSettings(props: ViewProps): Malevic.Child {
    function exportSettings() {
        saveFile('Noctis-Settings.json', JSON.stringify(props.data.settings, null, 4));
    }

    return (
        <ControlGroup>
            <ControlGroup.Control>
                <Button
                    onclick={exportSettings}
                    class="advanced__export-settings-button"
                >
                    Exportar configurações
                </Button>
            </ControlGroup.Control>
            <ControlGroup.Description>
                Salva as configurações num arquivo JSON
            </ControlGroup.Description>
        </ControlGroup>
    );
}
