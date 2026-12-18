import {m} from 'malevic';

import type {Theme} from '../../../../definitions';
import {DropDown} from '../../../controls';
import {MIN_FONT_SIZE_OPTIONS, buildReadingTextChange, buildStrictContrastChange, isStrictContrast} from '../../../text-options';

import ThemeControl from './theme-control';
import {YES_NO_OPTIONS} from './yes-no-options';

interface TextLegibilityProps {
    theme: Theme;
    onChange: (config: Partial<Theme>) => void;
}

const CONTRAST_OPTIONS: ReadonlyArray<{id: boolean; content: string}> = [
    {id: false, content: 'AA (4,5:1)'},
    {id: true, content: 'AAA (7:1)'},
];

const MIN_FONT_SIZE_DROPDOWN_OPTIONS = MIN_FONT_SIZE_OPTIONS.map((size) => ({
    id: size,
    content: size === 0 ? 'Desligado' : `${size} px`,
}));

// Padrão dos sites para melhorar o texto; cada site pode mudar pelo painel.
export default function TextLegibility({theme, onChange}: TextLegibilityProps): Malevic.Child {
    return (
        <Array>
            <ThemeControl label="Contraste mínimo do texto">
                <DropDown
                    options={CONTRAST_OPTIONS as Array<{id: boolean; content: string}>}
                    onChange={(isStrict: boolean) => onChange(buildStrictContrastChange(isStrict))}
                    selected={isStrictContrast(theme)}
                />
            </ThemeControl>
            <ThemeControl label="Espaço entre linhas para leitura">
                <DropDown
                    options={YES_NO_OPTIONS as Array<{id: boolean; content: string}>}
                    onChange={(isOn: boolean) => onChange({lineHeight: buildReadingTextChange(isOn).lineHeight})}
                    selected={theme.lineHeight > 0}
                />
            </ThemeControl>
            <ThemeControl label="Tamanho mínimo do texto">
                <DropDown
                    options={MIN_FONT_SIZE_DROPDOWN_OPTIONS}
                    onChange={(minFontSize: number) => onChange({minFontSize})}
                    selected={theme.minFontSize}
                />
            </ThemeControl>
        </Array>
    );
}
