import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import type {SiteMode} from '../../../utils/site-mode';
import {buildDefaultSiteModeChange, getDefaultSiteMode} from '../../../utils/site-mode';

export const SITE_MODE_LABELS: Readonly<Record<SiteMode, string>> = {
    on: 'Ligado',
    auto: 'Automático',
    off: 'Desligado',
};

const SITE_MODES: readonly SiteMode[] = ['on', 'auto', 'off'];

// Modo dos sites sem escolha própria. "Automático" segue a automação
// configurada na seção Automação (sem agenda, segue o sistema).
export function DefaultSiteMode(props: ViewProps): Malevic.Child {
    const {settings} = props.data;
    const defaultMode = getDefaultSiteMode(settings);
    return (
        <label class="settings-field">
            <span class="settings-field__label">Modo padrão para sites</span>
            <select
                class="settings-field__select"
                data-default-site-mode
                onchange={(event: Event & {target: HTMLSelectElement}) => props.actions.changeSettings(buildDefaultSiteModeChange(event.target.value as SiteMode, settings.automation))}
            >
                {SITE_MODES.map((mode) => <option value={mode} selected={mode === defaultMode}>{SITE_MODE_LABELS[mode]}</option>)}
            </select>
            <span class="settings-field__note">Vale para os sites sem escolha própria. No painel, Ligado/Automático/Desligado mudam só o site atual.</span>
        </label>
    );
}
