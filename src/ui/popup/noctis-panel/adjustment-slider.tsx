import {m} from 'malevic';
import {getContext} from 'malevic/dom';

import {getLocalMessage} from '../../../utils/locales';

import type {ThemeAdjustmentKind} from './model/theme-adjustment';
import {formatThemeAdjustmentValue, getThemeAdjustmentFillPercent, THEME_ADJUSTMENT_RANGES} from './model/theme-adjustment';

interface AdjustmentSliderProps {
    kind: ThemeAdjustmentKind;
    value: number;
    onChange: (value: number) => void;
}

// Valor arrastado ainda não salvo. Fica visível até o tema salvo alcançá-lo,
// para atualizações intermediárias do background não fazerem o controle pular.
interface AdjustmentSliderStore {
    previewValue?: number | null;
}

type RangeInputEvent = Event & {target: HTMLInputElement};

export default function AdjustmentSlider({kind, value, onChange}: AdjustmentSliderProps): Malevic.Child {
    const context = getContext();
    const store: AdjustmentSliderStore = context.store;
    if (store.previewValue === undefined || store.previewValue === value) {
        store.previewValue = null;
    }
    const shownValue = store.previewValue ?? value;
    const {min, max, step} = THEME_ADJUSTMENT_RANGES[kind];
    const inputId = `adjustment-${kind}`;

    function previewAdjustment(event: RangeInputEvent): void {
        store.previewValue = Number(event.target.value);
        context.refresh();
    }

    return (
        // A CSP das páginas da extensão bloqueia atributos style inline; o
        // objeto de estilo é aplicado via CSSOM, que ela permite.
        <div class="adjustment" style={{'--adjustment-fill': `${getThemeAdjustmentFillPercent(kind, shownValue)}%`}}>
            <label class="adjustment__label" for={inputId}>{getLocalMessage(kind)}</label>
            <output class="adjustment__value" for={inputId}>{formatThemeAdjustmentValue(kind, shownValue)}</output>
            <input
                id={inputId}
                class="adjustment__range"
                type="range"
                min={String(min)}
                max={String(max)}
                step={String(step)}
                value={String(shownValue)}
                // Arrastar só atualiza o painel; o tema é aplicado ao soltar,
                // para não reprocessar a página a cada pixel.
                oninput={previewAdjustment}
                onchange={(event: RangeInputEvent) => onChange(Number(event.target.value))}
            />
        </div>
    );
}
