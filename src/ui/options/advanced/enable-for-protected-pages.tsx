import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {CheckButton} from '../../controls';

export function EnableForProtectedPages(props: ViewProps): Malevic.Child {
    function onEnableForProtectedPages(value: boolean) {
        props.actions.changeSettings({enableForProtectedPages: value});
    }

    return (
        <CheckButton
            checked={props.data.settings.enableForProtectedPages}
            onChange={onEnableForProtectedPages}
            label={'Ativar em páginas restritas'}
            description={props.data.settings.enableForProtectedPages ?
                'Também é preciso liberar isso nas flags do Chrome' :
                'Desligado na Chrome Web Store e em outras páginas restritas'}
        />
    );
}
