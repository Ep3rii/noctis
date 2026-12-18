import {m} from 'malevic';

import {getLocalMessage} from '../../../utils/locales';

// Valores do motor de tema: 1 = escuro, 0 = claro.
const THEME_MODE_OPTIONS: ReadonlyArray<{mode: 0 | 1; messageKey: string}> = [
    {mode: 1, messageKey: 'dark'},
    {mode: 0, messageKey: 'light'},
];

interface ThemeModeSwitchProps {
    mode: number;
    onChange: (mode: 0 | 1) => void;
}

export default function ThemeModeSwitch({mode, onChange}: ThemeModeSwitchProps): Malevic.Child {
    return (
        <div class="theme-mode" role="radiogroup" aria-label={getLocalMessage('mode')}>
            <span class="theme-mode__label">{getLocalMessage('mode')}</span>
            {THEME_MODE_OPTIONS.map((option) => (
                <button
                    class={{'theme-mode__option': true, 'theme-mode__option--active': option.mode === mode}}
                    role="radio"
                    aria-checked={String(option.mode === mode)}
                    onclick={() => onChange(option.mode)}
                >
                    {getLocalMessage(option.messageKey)}
                </button>
            ))}
        </div>
    );
}
