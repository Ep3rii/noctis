import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import type {ThemeEngine} from '../../../generators/theme-engines';
import {getLocalMessage} from '../../../utils/locales';
import {getCurrentThemePreset} from '../../current-theme-preset';
import {ENGINE_CHOICE_OPTIONS} from '../../engine-choice-options';

import AppearanceColorsGroup from './appearance-colors-group';
import AppearanceFontGroup from './appearance-font-group';
import AppearanceImagesGroup from './appearance-images-group';
import {ResetButton, Scheme} from './controls';

// "Automático" é escolha do painel (por site); aqui define-se o padrão que ele usa.
const DEFAULT_ENGINE_OPTIONS = ENGINE_CHOICE_OPTIONS.filter(({choice}) => choice !== 'auto');

function AppearanceSubsection({title}: {title: string}, ...children: Malevic.Child[]): Malevic.Child {
    return (
        <div class="appearance-subsection">
            <h3 class="appearance-subsection__title">{title}</h3>
            {children}
        </div>
    );
}

// Tema global. Na página de Configurações a aba ativa é ela mesma, então
// getCurrentThemePreset devolve o tema global, nunca o de um site.
export function AppearanceTab(props: ViewProps): Malevic.Child {
    const {theme, change} = getCurrentThemePreset(props);
    return (
        <div class="settings-tab appearance-tab">
            <AppearanceSubsection title="Modo">
                <Scheme isDark={theme.mode === 1} onChange={(isDark) => change({mode: isDark ? 1 : 0})} />
                <label class="appearance-field">
                    <span class="appearance-field__label">Modo de geração padrão (usado por "Automático")</span>
                    <select
                        class="appearance-field__select"
                        onchange={(event: Event & {target: HTMLSelectElement}) => change({engine: event.target.value as ThemeEngine})}
                    >
                        {DEFAULT_ENGINE_OPTIONS.map(({choice, messageKey}) => (
                            <option value={choice} selected={choice === theme.engine}>{getLocalMessage(messageKey)}</option>
                        ))}
                    </select>
                </label>
            </AppearanceSubsection>
            <AppearanceSubsection title="Imagens e fundos">
                <AppearanceImagesGroup theme={theme} change={change} />
            </AppearanceSubsection>
            <AppearanceSubsection title="Cores">
                <AppearanceColorsGroup theme={theme} colorSchemes={props.data.colorScheme} change={change} />
            </AppearanceSubsection>
            <AppearanceSubsection title="Fonte e controles da página">
                <AppearanceFontGroup theme={theme} fonts={props.fonts ?? []} change={change} />
            </AppearanceSubsection>
            <ResetButton {...props} />
        </div>
    );
}
