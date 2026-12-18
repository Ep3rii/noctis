import {m} from 'malevic';

import {getLocalMessage} from '../../../utils/locales';

interface SiteOnlyToggleProps {
    isSiteOnly: boolean;
    isDisabled: boolean;
    onToggle: () => void;
}

export default function SiteOnlyToggle({isSiteOnly, isDisabled, onToggle}: SiteOnlyToggleProps): Malevic.Child {
    return (
        <button
            class={{'site-only': true, 'site-only--on': isSiteOnly}}
            role="switch"
            aria-checked={String(isSiteOnly)}
            disabled={isDisabled}
            onclick={onToggle}
        >
            <span class="site-only__track"><span class="site-only__knob" /></span>
            <span class="site-only__text">{getLocalMessage('site_only_adjustments')}</span>
        </button>
    );
}
