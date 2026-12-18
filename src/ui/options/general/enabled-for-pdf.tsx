import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {CheckButton} from '../../controls';

export function EnableForPDF(props: ViewProps): Malevic.Child {
    function onInvertPDFChange(checked: boolean) {
        props.actions.changeSettings({enableForPDF: checked});
    }

    return (
        <CheckButton
            checked={props.data.settings.enableForPDF}
            label="Escurecer PDFs"
            description={props.data.settings.enableForPDF ?
                'PDFs abertos no Chrome são escurecidos' :
                'PDFs ficam como estão'}
            onChange={onInvertPDFChange}
        />
    );
}
