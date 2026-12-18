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

// A lua só indica o estado do site (cheia = escuro, minguante = não).
// A ação fica no interruptor "Escurecer este site", abaixo dela.
export default function SiteMoonToggle({siteState, onToggle}: SiteMoonToggleProps): Malevic.Child {
    const context = getContext();
    const store: SiteMoonStore = context.store;
    const {isShownDark, isApplying} = resolveShownSiteDarkness(siteState.isSiteDark, store.pendingRequest ?? null);
    const statusMessageKey = isApplying ? 'site_status_applying' : getSiteStatusMessageKey(siteState.status);
    const isReloadAction = getSiteMoonAction(siteState) === 'reload-tab';

    function onSwitchClick(): void {
        if (isApplying) {
            return;
        }
        if (!isReloadAction) {
            store.pendingRequest = {requestedDark: !siteState.isSiteDark, clickedAtMs: Date.now()};
            // Redesenha depois do prazo para descartar um pedido que não chegou.
            setTimeout(() => context.refresh(), PENDING_MOON_TIMEOUT_MS + 100);
            context.refresh();
        }
        onToggle();
    }

    return (
        <section class="site-moon">
            <div class="site-moon__summary">
                <span
                    class={{
                        'site-moon__disc': true,
                        'site-moon__disc--full': isShownDark,
                        'site-moon__disc--waning': !isShownDark,
                        'site-moon__disc--applying': isApplying,
                    }}
                    aria-hidden="true"
                />
                <div class="site-moon__text">
                    <h1 class="site-moon__host" title={siteState.hostLabel}>{siteState.hostLabel}</h1>
                    <p class={{'site-moon__status': true, 'site-moon__status--warning': !isApplying && isWarningSiteStatus(siteState.status)}}>
                        {getLocalMessage(statusMessageKey).replace(/\n/g, ' ')}
                    </p>
                </div>
            </div>
            {isReloadAction ? (
                <button class="site-switch site-switch--reload" data-site-toggle onclick={onSwitchClick}>
                    {getLocalMessage('reload_page')}
                </button>
            ) : (
                <button
                    class={{'site-switch': true, 'site-switch--on': isShownDark}}
                    role="switch"
                    aria-checked={String(isShownDark)}
                    aria-busy={String(isApplying)}
                    disabled={!siteState.canToggle}
                    data-site-toggle
                    onclick={onSwitchClick}
                >
                    <span class="site-switch__track"><span class="site-switch__knob" /></span>
                    <span class="site-switch__text">{getLocalMessage('toggle_this_site')}</span>
                </button>
            )}
        </section>
    );
}
