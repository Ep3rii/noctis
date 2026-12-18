import {m} from 'malevic';

import {getLocalMessage} from '../../../utils/locales';

import type {ThemeAdjustmentKind} from './model/theme-adjustment';
import {formatThemeAdjustmentValue, getThemeAdjustmentFillPercent, THEME_ADJUSTMENT_RANGES} from './model/theme-adjustment';

interface AdjustmentSliderProps {
    kind: ThemeAdjustmentKind;
    value: number;
    onChange: (value: number) => void;
}

type RangeInputEvent = Event & {target: HTMLInputElement};

// A CSP das páginas da extensão (style-src 'self') bloqueia atributos style
// inline; por isso o preenchimento usa a propriedade CSS via CSSOM.
// Enquanto o usuário arrasta, só o número e a trilha mudam; o tema é
// aplicado ao soltar (change), para não reprocessar a página a cada pixel.
function previewAdjustment(kind: ThemeAdjustmentKind, event: RangeInputEvent): void {
    const previewValue = Number(event.target.value);
    const sliderRow = event.target.closest<HTMLElement>('.adjustment')!;
    sliderRow.style.setProperty('--adjustment-fill', `${getThemeAdjustmentFillPercent(kind, previewValue)}%`);
    sliderRow.querySelector('output')!.textContent = formatThemeAdjustmentValue(kind, previewValue);
}

export default function AdjustmentSlider({kind, value, onChange}: AdjustmentSliderProps): Malevic.Child {
    const {min, max, step} = THEME_ADJUSTMENT_RANGES[kind];
    const inputId = `adjustment-${kind}`;
    return (
        <div class="adjustment" style={{'--adjustment-fill': `${getThemeAdjustmentFillPercent(kind, value)}%`}}>
            <label class="adjustment__label" for={inputId}>{getLocalMessage(kind)}</label>
            <output class="adjustment__value" for={inputId}>{formatThemeAdjustmentValue(kind, value)}</output>
            <input
                id={inputId}
                class="adjustment__range"
                type="range"
                min={String(min)}
                max={String(max)}
                step={String(step)}
                value={String(value)}
                oninput={(event: RangeInputEvent) => previewAdjustment(kind, event)}
                onchange={(event: RangeInputEvent) => onChange(Number(event.target.value))}
            />
        </div>
    );
}
