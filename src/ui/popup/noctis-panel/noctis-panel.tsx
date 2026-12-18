import {m} from 'malevic';
import {withForms} from 'malevic/forms';

import type {ViewProps} from '../../../definitions';
import {getLocalMessage} from '../../../utils/locales';
import {resolveSiteThemeEngine} from '../../../utils/site-theme-engine';
import {getCurrentThemePreset} from '../../current-theme-preset';
import {compose} from '../../utils';

import GlobalModeSwitch from './global-mode-switch';
import PanelFooter from './panel-footer';
import type {SiteState} from './model/site-state';
import {buildSiteState, getSiteMoonAction} from './model/site-state';
import SiteMoonToggle from './site-moon-toggle';
import ThemeAdjustments from './theme-adjustments';

// Ação do interruptor do site. PDFs não entram na lista de sites: são ligados
// pela opção enableForPDF.
// Uma aba sem o script do Noctis é recarregada para recebê-lo.
function onSiteSwitchClick({data, actions}: ViewProps, siteState: SiteState): void {
    const moonAction = getSiteMoonAction(siteState);
    if (moonAction === 'reload-tab') {
        chrome.tabs.reload(data.activeTab.id!);
        return;
    }
    if (moonAction === 'toggle-pdf') {
        actions.changeSettings({enableForPDF: !data.settings.enableForPDF});
        return;
    }
    actions.toggleActiveTab();
}

function NoctisPanel(props: ViewProps): Malevic.Child {
    const {data, actions} = props;
    if (!data.isReady) {
        return (
            <body class="noctis-panel noctis-panel--loading">
                <p class="noctis-panel__loading">{getLocalMessage('loading_please_wait')}</p>
            </body>
        );
    }
    const siteState = buildSiteState(data);
    const {theme} = getCurrentThemePreset(props);
    return (
        <body class={{'noctis-panel': true, 'noctis-panel--off': !data.isEnabled}}>
            <header class="panel-header">
                <img class="panel-header__wordmark" src="../assets/images/noctis-wordmark.svg" alt="Noctis" />
                <GlobalModeSwitch settings={data.settings} actions={actions} />
            </header>
            <SiteMoonToggle siteState={siteState} onToggle={() => onSiteSwitchClick(props, siteState)} />
            <ThemeAdjustments data={data} actions={actions} siteState={siteState} />
            <PanelFooter data={data} siteState={siteState} themeEngine={resolveSiteThemeEngine(data.settings.siteEngines, data.activeTab.url, theme.engine)} />
        </body>
    );
}

// withForms mantém o valor dos sliders sincronizado com o tema quando ele
// muda por fora (outro popup, atalho, automação).
export default compose(NoctisPanel as any, withForms) as (props: ViewProps) => Malevic.Child;
