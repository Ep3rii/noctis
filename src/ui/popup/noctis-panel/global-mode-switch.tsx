import {m} from 'malevic';

import type {ExtensionActions, UserSettings} from '../../../definitions';
import {getLocalMessage} from '../../../utils/locales';

import type {GlobalMode} from './model/global-mode';
import {buildGlobalModeChange, getGlobalMode, GLOBAL_MODES} from './model/global-mode';

const GLOBAL_MODE_MESSAGE_KEYS: Readonly<Record<GlobalMode, string>> = {
    on: 'global_mode_on',
    auto: 'global_mode_auto',
    off: 'global_mode_off',
};

interface GlobalModeSwitchProps {
    settings: UserSettings;
    actions: ExtensionActions;
}

// data-global-mode é o seletor estável usado pelos testes de ponta a ponta.
export default function GlobalModeSwitch({settings, actions}: GlobalModeSwitchProps): Malevic.Child {
    const activeMode = getGlobalMode(settings);
    return (
        <div class="global-mode" role="radiogroup" aria-label={getLocalMessage('global_mode_label')}>
            {GLOBAL_MODES.map((mode) => (
                <button
                    class={{'global-mode__option': true, 'global-mode__option--active': mode === activeMode}}
                    role="radio"
                    aria-checked={String(mode === activeMode)}
                    data-global-mode={mode}
                    onclick={() => actions.changeSettings(buildGlobalModeChange(mode, settings.automation))}
                >
                    {getLocalMessage(GLOBAL_MODE_MESSAGE_KEYS[mode])}
                </button>
            ))}
        </div>
    );
}
