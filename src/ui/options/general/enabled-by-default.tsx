import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {CheckButton} from '../../controls';

export function EnabledByDefault(props: ViewProps): Malevic.Child {
    function onEnabledByDefaultChange(checked: boolean) {
        props.actions.changeSettings({enabledByDefault: checked});
    }

    return (
        <CheckButton
            checked={props.data.settings.enabledByDefault}
            label="Escurecer todos os sites"
            description={props.data.settings.enabledByDefault ?
                'Todos os sites são escurecidos, menos os da lista de exceções' :
                'Só os sites da lista são escurecidos'}
            onChange={onEnabledByDefaultChange}
        />
    );
}
