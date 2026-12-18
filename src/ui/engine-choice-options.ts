import {ThemeEngine} from '../generators/theme-engines';
import type {SiteEngineChoice, SiteEngineOverride} from '../utils/site-theme-engine';
import {findSiteEngineOverride} from '../utils/site-theme-engine';

export interface EngineChoiceOption {
    choice: SiteEngineChoice;
    messageKey: string;
}

// Nomes simples para os motores; o nome técnico aparece entre parênteses.
export const ENGINE_CHOICE_OPTIONS: readonly EngineChoiceOption[] = [
    {choice: 'auto', messageKey: 'engine_choice_default'},
    {choice: ThemeEngine.dynamicTheme, messageKey: 'engine_choice_balanced'},
    {choice: ThemeEngine.cssFilter, messageKey: 'engine_choice_fast'},
    {choice: ThemeEngine.svgFilter, messageKey: 'engine_choice_faithful'},
    {choice: ThemeEngine.staticTheme, messageKey: 'engine_choice_light'},
];

export function getSiteEngineChoice(siteEngines: readonly SiteEngineOverride[], tabURL: string): SiteEngineChoice {
    return findSiteEngineOverride(siteEngines, tabURL)?.engine ?? 'auto';
}

export interface DefaultEngineDescription {
    messageKey: string;
    engineMessageKey: string;
}

// "Padrão" mostra qual modo está valendo, para não prometer uma escolha
// automática por site que não existe.
export function describeDefaultEngineChoice(globalEngine: ThemeEngine): DefaultEngineDescription {
    const globalOption = ENGINE_CHOICE_OPTIONS.find(({choice}) => choice === globalEngine);
    if (!globalOption) {
        throw new Error(`Modo de geração global desconhecido: ${JSON.stringify(globalEngine)}; esperado um de ${ENGINE_CHOICE_OPTIONS.map(({choice}) => choice).join(', ')}.`);
    }
    return {messageKey: 'engine_choice_default', engineMessageKey: globalOption.messageKey};
}
