import {m} from 'malevic';
import {withForms} from 'malevic/forms';

import type {ViewProps} from '../../../definitions';
import {getLocalMessage} from '../../../utils/locales';
import {resolveSiteThemeEngine} from '../../../utils/site-theme-engine';
import {getCurrentThemePreset} from '../../current-theme-preset';
import {compose} from '../../utils';

import PanelFooter from './panel-footer';
import {buildSiteState} from './model/site-state';
import SiteModeSwitch from './site-mode-switch';
import SiteStatusMoon from './site-status-moon';
import ThemeAdjustments from './theme-adjustments';

function NoctisPanel(props: ViewProps): Malevic.Child {
    const {data, actions} = props;
    if (!data.isReady) {
        return (
            <body class="noctis-panel noctis-panel--loading">
                <p class="noctis-panel__loading">{getLocalMessage('loading_please_wait')}</p>
            </body>
        );
    }
    const {theme} = getCurrentThemePreset(props);
    const siteState = buildSiteState(data, theme.mode);
    return (
        <body class={{'noctis-panel': true, 'noctis-panel--off': siteState.siteMode.mode === 'off'}}>
            <header class="panel-header">
                <img class="panel-header__wordmark" src="../assets/images/noctis-wordmark.svg" alt="Noctis" />
            </header>
            <SiteStatusMoon siteState={siteState} tabId={data.activeTab.id} />
            <SiteModeSwitch settings={data.settings} tabUrl={data.activeTab.url} siteMode={siteState.siteMode} actions={actions} />
            <ThemeAdjustments data={data} actions={actions} siteState={siteState} />
            <PanelFooter data={data} siteState={siteState} themeEngine={resolveSiteThemeEngine(data.settings.siteEngines, data.activeTab.url, theme.engine)} />
        </body>
    );
}

// withForms mantém o valor dos sliders sincronizado com o tema quando ele
// muda por fora (outro popup, atalho, automação).
export default compose(NoctisPanel as any, withForms) as (props: ViewProps) => Malevic.Child;
