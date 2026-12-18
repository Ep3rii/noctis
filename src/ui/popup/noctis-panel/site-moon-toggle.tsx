import {m} from 'malevic';
import {getContext} from 'malevic/dom';

import {getLocalMessage} from '../../../utils/locales';

import type {PendingMoonRequest} from './model/pending-moon';
import {PENDING_MOON_TIMEOUT_MS, resolveShownSiteDarkness} from './model/pending-moon';
import type {SiteState} from './model/site-state';
import {getSiteMoonAction} from './model/site-state';
import {getSiteStatusMessageKey, isWarningSiteStatus} from './model/site-status';

interface SiteMoonToggleProps {
    siteState: SiteState;
    onToggle: () => void;
}

interface SiteMoonStore {
    pendingRequest?: PendingMoonRequest | null;
}

// A lua é o interruptor do site: cheia quando a página está escura,
// minguante quando não está. É o único elemento grande do painel.
export default function SiteMoonToggle({siteState, onToggle}: SiteMoonToggleProps): Malevic.Child {
    const context = getContext();
    const store: SiteMoonStore = context.store;
    const {isShownDark, isApplying} = resolveShownSiteDarkness(siteState.isSiteDark, store.pendingRequest ?? null);
    const statusMessageKey = isApplying ? 'site_status_applying' : getSiteStatusMessageKey(siteState.status);

    function onMoonClick(): void {
        if (isApplying) {
            return;
        }
        if (getSiteMoonAction(siteState) !== 'reload-tab') {
            store.pendingRequest = {requestedDark: !siteState.isSiteDark, clickedAtMs: Date.now()};
            // Redesenha depois do prazo para descartar um pedido que não chegou.
            setTimeout(() => context.refresh(), PENDING_MOON_TIMEOUT_MS + 100);
            context.refresh();
        }
        onToggle();
    }

    return (
        <section class="site-moon">
            <button
                class={{
                    'site-moon__toggle': true,
                    'site-moon__toggle--full': isShownDark,
                    'site-moon__toggle--waning': !isShownDark,
                    'site-moon__toggle--applying': isApplying,
                }}
                role="switch"
                aria-checked={String(isShownDark)}
                aria-busy={String(isApplying)}
                aria-label={`${getLocalMessage('toggle_current_site')}: ${siteState.hostLabel}`}
                disabled={!siteState.canToggle}
                data-site-toggle
                onclick={onMoonClick}
            >
                <span class="site-moon__disc" />
            </button>
            <h1 class="site-moon__host" title={siteState.hostLabel}>{siteState.hostLabel}</h1>
            <p class={{'site-moon__status': true, 'site-moon__status--warning': !isApplying && isWarningSiteStatus(siteState.status)}}>
                {getLocalMessage(statusMessageKey).replace(/\n/g, ' ')}
            </p>
        </section>
    );
}
