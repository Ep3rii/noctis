import {m} from 'malevic';

import type {Theme} from '../../../definitions';

const BACKGROUND_IMAGE_MODE_OPTIONS: ReadonlyArray<{mode: Theme['backgroundImages']; label: string}> = [
    {mode: 'smart', label: 'Preservar, invertendo só ícones que sumiriam (padrão)'},
    {mode: 'dim', label: 'Escurecer imagens claras no modo Escuro'},
    {mode: 'preserve', label: 'Nunca alterar, nem ícones'},
];

const PHOTO_DIMMING_MAX_PERCENT = 50;
const PHOTO_DIMMING_STEP_PERCENT = 5;

interface AppearanceImagesGroupProps {
    theme: Theme;
    change: (config: Partial<Theme>) => void;
}

// Vale para o modo de geração Equilibrado (dinâmico); os filtros invertem a
// página inteira e não distinguem imagens.
export default function AppearanceImagesGroup({theme, change}: AppearanceImagesGroupProps): Malevic.Child {
    return (
        <div class="appearance-images">
            <label class="appearance-field">
                <span class="appearance-field__label">Imagens de fundo</span>
                <select
                    class="appearance-field__select"
                    onchange={(event: Event & {target: HTMLSelectElement}) => change({backgroundImages: event.target.value as Theme['backgroundImages']})}
                >
                    {BACKGROUND_IMAGE_MODE_OPTIONS.map(({mode, label}) => (
                        <option value={mode} selected={mode === theme.backgroundImages}>{label}</option>
                    ))}
                </select>
            </label>
            <label class="appearance-field">
                {/* O malevic só desenha texto: números precisam virar string. */}
                <span class="appearance-field__label">{`Escurecer fotos e vídeos: ${theme.photoDimming}%`}</span>
                <input
                    class="appearance-field__range"
                    type="range"
                    min="0"
                    max={String(PHOTO_DIMMING_MAX_PERCENT)}
                    step={String(PHOTO_DIMMING_STEP_PERCENT)}
                    value={String(theme.photoDimming)}
                    onchange={(event: Event & {target: HTMLInputElement}) => change({photoDimming: Number(event.target.value)})}
                />
            </label>
            <p class="appearance-field__note">Fotos, mapas e vídeos não são alterados. Ícones e logos transparentes da mesma cor do fundo são invertidos para não sumir. Vale no modo Equilibrado (dinâmico).</p>
        </div>
    );
}
