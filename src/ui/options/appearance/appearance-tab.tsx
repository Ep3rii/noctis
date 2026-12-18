import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {getCurrentThemePreset} from '../../current-theme-preset';

import AppearanceColorsGroup from './appearance-colors-group';
import AppearanceFontGroup from './appearance-font-group';
import Collapsible from './collapsible-panel';
import {Mode, ResetButton, Scheme} from './controls';

// Ajustes do tema global que não cabem no painel do popup. Aqui a aba ativa é
// a própria página de Opções, então getCurrentThemePreset devolve o tema global.
export function AppearanceTab(props: ViewProps): Malevic.Child {
    const {theme, change} = getCurrentThemePreset(props);
    return (
        <div class="settings-tab appearance-tab">
            <Collapsible>
                <Collapsible.Group id="engine" label="Theme engine and mode">
                    <Array>
                        <Scheme isDark={theme.mode === 1} onChange={(isDark) => change({mode: isDark ? 1 : 0})} />
                        <Mode mode={theme.engine} onChange={(engine) => change({engine})} />
                    </Array>
                </Collapsible.Group>
                <Collapsible.Group id="colors" label="Colors">
                    <AppearanceColorsGroup theme={theme} colorSchemes={props.data.colorScheme} change={change} />
                </Collapsible.Group>
                <Collapsible.Group id="font" label="Font and page controls">
                    <AppearanceFontGroup theme={theme} fonts={props.fonts ?? []} change={change} />
                </Collapsible.Group>
            </Collapsible>
            <ResetButton {...props} />
        </div>
    );
}
