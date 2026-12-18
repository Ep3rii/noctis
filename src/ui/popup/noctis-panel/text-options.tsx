import {m} from 'malevic';

import type {Theme} from '../../../definitions';
import {getLocalMessage} from '../../../utils/locales';

import {
    MIN_FONT_SIZE_OPTIONS,
    buildReadingTextChange,
    buildSharpTextChange,
    buildStrictContrastChange,
    isReadingText,
    isSharpText,
    isStrictContrast,
} from '../../text-options';

interface TextOptionsProps {
    theme: Theme;
    onChange: (config: Partial<Theme>) => void;
}

interface TextToggle {
    key: string;
    messageKey: string;
    hintKey: string;
    isOn: (theme: Theme) => boolean;
    buildChange: (isOn: boolean) => Partial<Theme>;
}

const TEXT_TOGGLES: readonly TextToggle[] = [
    {key: 'sharp', messageKey: 'text_sharp', hintKey: 'text_sharp_hint', isOn: isSharpText, buildChange: buildSharpTextChange},
    {key: 'reading', messageKey: 'text_reading', hintKey: 'text_reading_hint', isOn: isReadingText, buildChange: buildReadingTextChange},
    {key: 'strict-contrast', messageKey: 'text_strict_contrast', hintKey: 'text_strict_contrast_hint', isOn: isStrictContrast, buildChange: buildStrictContrastChange},
];

function getMinFontSizeLabel(size: number): string {
    return size === 0 ? getLocalMessage('text_min_size_off') : `${size} px`;
}

// Melhorar o texto do site atual: contorno, leitura, contraste AAA e tamanho mínimo.
export default function TextOptions({theme, onChange}: TextOptionsProps): Malevic.Child {
    return (
        <div class="text-options">
            <div class="text-options__row">
                <span class="text-options__label">{getLocalMessage('text_options_label')}</span>
                {TEXT_TOGGLES.map((toggle) => {
                    const isOn = toggle.isOn(theme);
                    return (
                        <button
                            class={{'text-options__toggle': true, 'text-options__toggle--on': isOn}}
                            aria-pressed={String(isOn)}
                            title={getLocalMessage(toggle.hintKey)}
                            data-text-option={toggle.key}
                            onclick={() => onChange(toggle.buildChange(!isOn))}
                        >
                            {getLocalMessage(toggle.messageKey)}
                        </button>
                    );
                })}
            </div>
            <div class="text-options__size">
                <label class="text-options__label" for="text-min-size">{getLocalMessage('text_min_size_label')}</label>
                <select
                    id="text-min-size"
                    class="text-options__select"
                    data-text-min-size
                    onchange={(event: Event & {target: HTMLSelectElement}) => onChange({minFontSize: Number(event.target.value)})}
                >
                    {MIN_FONT_SIZE_OPTIONS.map((size) => (
                        <option value={String(size)} selected={size === theme.minFontSize}>{getMinFontSizeLabel(size)}</option>
                    ))}
                </select>
            </div>
        </div>
    );
}
