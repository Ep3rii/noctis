import {m} from 'malevic';

import {getLocalMessage} from '../../../utils/locales';

import type {SiteState} from './model/site-state';
import {getSiteStatusMessageKey, isWarningSiteStatus} from './model/site-status';

interface SiteStatusMoonProps {
    siteState: SiteState;
    tabId: number | null;
}

// A lua só indica o estado do site (cheia = escuro, minguante = não). Quem
// decide é o seletor Ligado/Automático/Desligado do site, acima dela.
export default function SiteStatusMoon({siteState, tabId}: SiteStatusMoonProps): Malevic.Child {
    const needsReload = siteState.status === 'needs-reload' && tabId !== null;
    return (
        <section class="site-moon">
            <div class="site-moon__summary">
                <span
                    class={{
                        'site-moon__disc': true,
                        'site-moon__disc--full': siteState.isSiteDark,
                        'site-moon__disc--waning': !siteState.isSiteDark,
                    }}
                    aria-hidden="true"
                />
                <div class="site-moon__text">
                    <h1 class="site-moon__host" title={siteState.hostLabel}>{siteState.hostLabel}</h1>
                    <p class={{'site-moon__status': true, 'site-moon__status--warning': isWarningSiteStatus(siteState.status)}}>
                        {getLocalMessage(getSiteStatusMessageKey(siteState.status)).replace(/\n/g, ' ')}
                    </p>
                </div>
            </div>
            {needsReload ? (
                <button class="site-moon__reload" data-site-reload onclick={() => chrome.tabs.reload(tabId!)}>
                    {getLocalMessage('reload_page')}
                </button>
            ) : null}
        </section>
    );
}
