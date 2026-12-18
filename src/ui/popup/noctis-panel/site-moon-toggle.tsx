import {m} from 'malevic';

import {getLocalMessage} from '../../../utils/locales';

import type {SiteState} from './model/site-state';
import {getSiteStatusMessageKey, isWarningSiteStatus} from './model/site-status';

interface SiteMoonToggleProps {
    siteState: SiteState;
    onToggle: () => void;
}

// A lua é o interruptor do site: cheia quando a página está escura,
// minguante quando não está. É o único elemento grande do painel.
export default function SiteMoonToggle({siteState, onToggle}: SiteMoonToggleProps): Malevic.Child {
    const statusText = getLocalMessage(getSiteStatusMessageKey(siteState.status)).replace(/\n/g, ' ');
    return (
        <section class="site-moon">
            <button
                class={{
                    'site-moon__toggle': true,
                    'site-moon__toggle--full': siteState.isSiteDark,
                    'site-moon__toggle--waning': !siteState.isSiteDark,
                }}
                role="switch"
                aria-checked={String(siteState.isSiteDark)}
                aria-label={`${getLocalMessage('toggle_current_site')}: ${siteState.hostLabel}`}
                disabled={!siteState.canToggle}
                data-site-toggle
                onclick={onToggle}
            >
                <span class="site-moon__disc" />
            </button>
            <h1 class="site-moon__host" title={siteState.hostLabel}>{siteState.hostLabel}</h1>
            <p class={{'site-moon__status': true, 'site-moon__status--warning': isWarningSiteStatus(siteState.status)}}>
                {statusText}
            </p>
        </section>
    );
}
