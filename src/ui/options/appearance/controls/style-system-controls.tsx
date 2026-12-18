import {m} from 'malevic';

import {DropDown} from '../../../controls';

import ThemeControl from './theme-control';
import {YES_NO_OPTIONS} from './yes-no-options';

export default function StyleSystemControls(props: {value: boolean; onChange: (value: boolean) => void}) {
    return (
        <ThemeControl label="Estilizar campos e botões">
            <DropDown
                options={YES_NO_OPTIONS as Array<{id: boolean; content: string}>}
                onChange={props.onChange}
                selected={props.value}
            />
        </ThemeControl>
    );
}
