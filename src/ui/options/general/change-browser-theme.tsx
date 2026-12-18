import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {CheckButton} from '../../controls';

export function ChangeBrowserTheme(props: ViewProps): Malevic.Child {
    function onBrowserThemeChange(checked: boolean) {
        props.actions.changeSettings({changeBrowserTheme: checked});
    }

    return (
        <CheckButton
            checked={props.data.settings.changeBrowserTheme}
            label="Mudar o tema do navegador"
            description={props.data.settings.changeBrowserTheme ?
                'Tema do navegador personalizado' :
                'Tema padrão do navegador'}
            onChange={onBrowserThemeChange}
        />
    );
}
