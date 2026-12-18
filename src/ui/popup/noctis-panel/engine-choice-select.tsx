import {m} from 'malevic';

import type {ThemeEngine} from '../../../generators/theme-engines';
import {getLocalMessage} from '../../../utils/locales';
import type {SiteEngineChoice} from '../../../utils/site-theme-engine';

import type {EngineChoiceOption} from '../../engine-choice-options';
import {describeDefaultEngineChoice, ENGINE_CHOICE_OPTIONS} from '../../engine-choice-options';

interface EngineChoiceSelectProps {
    choice: SiteEngineChoice;
    globalEngine: ThemeEngine;
    isDisabled: boolean;
    onChange: (choice: SiteEngineChoice) => void;
}

// Troca o modo de geração só para o site atual; "Padrão" volta ao modo global.
function getEngineChoiceLabel(option: EngineChoiceOption, globalEngine: ThemeEngine): string {
    if (option.choice !== 'auto') {
        return getLocalMessage(option.messageKey);
    }
    const {messageKey, engineMessageKey} = describeDefaultEngineChoice(globalEngine);
    // Sem o nome técnico entre parênteses, para caber na largura do painel.
    const engineShortName = getLocalMessage(engineMessageKey).replace(/\s*\(.*\)$/, '');
    return `${getLocalMessage(messageKey)}: ${engineShortName}`;
}

export default function EngineChoiceSelect({choice, globalEngine, isDisabled, onChange}: EngineChoiceSelectProps): Malevic.Child {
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
                        {getEngineChoiceLabel(option, globalEngine)}
                    </option>
                ))}
            </select>
        </div>
    );
}
