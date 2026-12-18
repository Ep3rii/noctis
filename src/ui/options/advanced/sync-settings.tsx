import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {CheckButton} from '../../controls';

export function SyncSettings(props: ViewProps): Malevic.Child {
    function onSyncSettingsChange(checked: boolean) {
        props.actions.changeSettings({syncSettings: checked});
    }

    return (
        <CheckButton
            checked={props.data.settings.syncSettings}
            label="Sincronizar com a conta Google"
            description={props.data.settings.syncSettings ?
                'As configurações vão para os navegadores logados na sua conta' :
                'As configurações ficam só neste computador'}
            onChange={onSyncSettingsChange}
        />
    );
}
