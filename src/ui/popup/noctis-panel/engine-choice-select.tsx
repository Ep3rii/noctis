import {m} from 'malevic';

import {getLocalMessage} from '../../../utils/locales';
import type {SiteEngineChoice} from '../../../utils/site-theme-engine';

import {ENGINE_CHOICE_OPTIONS} from '../../engine-choice-options';

interface EngineChoiceSelectProps {
    choice: SiteEngineChoice;
    isDisabled: boolean;
    onChange: (choice: SiteEngineChoice) => void;
}

// Troca o modo de geração só para o site atual; "Automático" volta ao padrão.
export default function EngineChoiceSelect({choice, isDisabled, onChange}: EngineChoiceSelectProps): Malevic.Child {
    return (
        <div class="engine-choice">
            <label class="engine-choice__label" for="engine-choice">{getLocalMessage('engine_choice_label')}</label>
            <select
                id="engine-choice"
                class="engine-choice__select"
                disabled={isDisabled}
                onchange={(event: Event & {target: HTMLSelectElement}) => onChange(event.target.value as SiteEngineChoice)}
            >
                {ENGINE_CHOICE_OPTIONS.map((option) => (
                    <option value={option.choice} selected={option.choice === choice}>
                        {getLocalMessage(option.messageKey)}
                    </option>
                ))}
            </select>
        </div>
    );
}
