import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {CheckButton} from '../../controls';

export function DetectDarkTheme(props: ViewProps): Malevic.Child {
    function onDetectDarkThemeChange(checked: boolean) {
        props.actions.changeSettings({detectDarkTheme: checked});
    }

    return (
        <CheckButton
            checked={props.data.settings.detectDarkTheme}
            label="Respeitar sites que já são escuros"
            description={props.data.settings.detectDarkTheme ?
                'Sites com tema escuro próprio ficam como estão. Para escurecer um deles mesmo assim, toque na lua no painel.' :
                'O Noctis escurece todos os sites, mesmo os que já têm tema escuro próprio'}
            onChange={onDetectDarkThemeChange}
        />
    );
}
