import {m} from 'malevic';

import type {ExtensionActions, UserSettings} from '../../../definitions';
import {getLocalMessage} from '../../../utils/locales';
import type {ResolvedSiteMode, SiteMode} from '../../../utils/site-mode';
import {buildSiteModeChange, getDefaultSiteMode} from '../../../utils/site-mode';

const SITE_MODE_OPTIONS: ReadonlyArray<{mode: SiteMode; messageKey: string}> = [
    {mode: 'on', messageKey: 'global_mode_on'},
    {mode: 'auto', messageKey: 'global_mode_auto'},
    {mode: 'off', messageKey: 'global_mode_off'},
];

interface SiteModeSwitchProps {
    settings: UserSettings;
    tabUrl: string;
    siteMode: ResolvedSiteMode;
    actions: ExtensionActions;
}

// Ligado / Automático / Desligado só para o site atual. Escolher o modo
// padrão remove a escolha do site (ver buildSiteModeChange).
// data-site-mode é o seletor estável usado pelos testes de ponta a ponta.
export default function SiteModeSwitch({settings, tabUrl, siteMode, actions}: SiteModeSwitchProps): Malevic.Child {
    const defaultMode = getDefaultSiteMode(settings);
    const sourceMessageKey = siteMode.isExplicit ? 'site_mode_explicit' : 'site_mode_follows_default';
    return (
        <div class="site-mode">
            <div class="site-mode__options" role="radiogroup" aria-label={getLocalMessage('site_mode_label')}>
                {SITE_MODE_OPTIONS.map(({mode, messageKey}) => (
                    <button
                        class={{'site-mode__option': true, 'site-mode__option--active': mode === siteMode.mode}}
                        role="radio"
                        aria-checked={String(mode === siteMode.mode)}
                        data-site-mode={mode}
                        onclick={() => actions.changeSettings({siteModes: buildSiteModeChange(settings.siteModes, tabUrl, mode, defaultMode)})}
                    >
                        {getLocalMessage(messageKey)}
                    </button>
                ))}
            </div>
            <p class="site-mode__source">{getLocalMessage(sourceMessageKey)}</p>
        </div>
    );
}
