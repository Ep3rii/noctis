import {m} from 'malevic';

import type {Theme, ViewProps} from '../../../definitions';
import {getLocalMessage} from '../../../utils/locales';
import {buildSiteEngineChange} from '../../../utils/site-theme-engine';
import {getCurrentThemePreset} from '../../current-theme-preset';
import {getSiteEngineChoice} from '../../engine-choice-options';

import AdjustmentSlider from './adjustment-slider';
import EngineChoiceSelect from './engine-choice-select';
import type {SiteState} from './model/site-state';
import {areAdjustmentsActiveOnPage, shouldExplainInactiveAdjustments} from './model/site-status';
import {buildSiteThemeChange, buildSiteThemeReset, hasSiteTheme} from './model/site-theme';
import type {ThemeAdjustmentKind} from './model/theme-adjustment';
import TextOptions from './text-options';
import ThemeModeSwitch from './theme-mode-switch';

const ADJUSTMENT_KINDS: readonly ThemeAdjustmentKind[] = ['brightness', 'contrast', 'sepia', 'grayscale'];

interface ThemeAdjustmentsProps extends ViewProps {
    siteState: SiteState;
}

// Todo ajuste vale só para o site atual (tema do site, criado no primeiro
// ajuste). "Usar ajustes padrão" volta o site ao tema das Configurações.
export default function ThemeAdjustments({data, actions, siteState}: ThemeAdjustmentsProps): Malevic.Child {
    const {theme} = getCurrentThemePreset({data, actions});
    const tabUrl = data.activeTab.url;
    const isSiteRestricted = siteState.status === 'protected' || siteState.status === 'local-files-forbidden';
    const changeSiteTheme = (config: Partial<Theme>) => actions.changeSettings(buildSiteThemeChange(data.settings, tabUrl, config));
    return (
        <section class={{'theme-adjustments': true, 'theme-adjustments--inactive': !areAdjustmentsActiveOnPage(siteState)}}>
            {shouldExplainInactiveAdjustments(siteState) ? <p class="theme-adjustments__hint">{getLocalMessage('adjustments_inactive_hint')}</p> : null}
            <ThemeModeSwitch mode={theme.mode} onChange={(mode) => changeSiteTheme({mode})} />
            <EngineChoiceSelect
                choice={getSiteEngineChoice(data.settings.siteEngines, tabUrl)}
                globalEngine={data.settings.theme.engine}
                isDisabled={isSiteRestricted}
                onChange={(choice) => actions.changeSettings({siteEngines: buildSiteEngineChange(data.settings.siteEngines, tabUrl, choice)})}
            />
            {ADJUSTMENT_KINDS.map((kind) => (
                <AdjustmentSlider kind={kind} value={theme[kind]} onChange={(value) => changeSiteTheme({[kind]: value})} />
            ))}
            <TextOptions theme={theme} onChange={changeSiteTheme} />
            {hasSiteTheme(data.settings.customThemes, tabUrl) ? (
                <button class="theme-adjustments__reset" data-site-theme-reset onclick={() => actions.changeSettings(buildSiteThemeReset(data.settings.customThemes, tabUrl))}>
                    {getLocalMessage('reset_site_adjustments')}
                </button>
            ) : null}
        </section>
    );
}
