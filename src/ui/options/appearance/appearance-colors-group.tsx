import {m} from 'malevic';

import {DEFAULT_COLORS, DEFAULT_SETTINGS, DEFAULT_THEME} from '../../../defaults';
import type {Theme} from '../../../definitions';
import type {ParsedColorSchemeConfig} from '../../../utils/colorscheme-parser';

import {BackgroundColor, ColorSchemeDropDown, Scrollbar, SelectionColorEditor, TextColor} from './controls';

interface AppearanceColorsGroupProps {
    theme: Theme;
    colorSchemes: ParsedColorSchemeConfig;
    change: (config: Partial<Theme>) => void;
}

// Trocar a cor de fundo ou de texto à mão zera brilho, contraste, sépia e
// cinza, porque esses filtros alterariam a cor escolhida.
const NEUTRAL_FILTER_VALUES: Partial<Theme> = {
    brightness: DEFAULT_THEME.brightness,
    contrast: DEFAULT_THEME.contrast,
    sepia: DEFAULT_THEME.sepia,
    grayscale: DEFAULT_THEME.grayscale,
};

export default function AppearanceColorsGroup({theme, colorSchemes, change}: AppearanceColorsGroupProps): Malevic.Child {
    const isDarkScheme = theme.mode === 1;
    const schemeProperty: keyof Theme = isDarkScheme ? 'darkColorScheme' : 'lightColorScheme';
    const backgroundProperty: keyof Theme = isDarkScheme ? 'darkSchemeBackgroundColor' : 'lightSchemeBackgroundColor';
    const textProperty: keyof Theme = isDarkScheme ? 'darkSchemeTextColor' : 'lightSchemeTextColor';
    const defaultColors = isDarkScheme ? DEFAULT_COLORS.darkScheme : DEFAULT_COLORS.lightScheme;
    const availableSchemes = isDarkScheme ? colorSchemes.dark : colorSchemes.light;
    const schemeOptions = Object.keys(availableSchemes)
        .sort((first, second) => first.localeCompare(second))
        .map((schemeName) => ({id: schemeName, content: schemeName}));

    function selectColorScheme(schemeName: string): void {
        change({
            [schemeProperty]: schemeName,
            [backgroundProperty]: availableSchemes[schemeName].backgroundColor,
            [textProperty]: availableSchemes[schemeName].textColor,
        });
    }

    return (
        <Array>
            <ColorSchemeDropDown
                selected={isDarkScheme ? theme.darkColorScheme : theme.lightColorScheme}
                values={schemeOptions}
                onChange={selectColorScheme}
            />
            <BackgroundColor
                value={theme[backgroundProperty] === 'auto' ? defaultColors.background : theme[backgroundProperty]}
                onChange={(color) => change({[backgroundProperty]: color, ...NEUTRAL_FILTER_VALUES, [schemeProperty]: 'Default'})}
                canReset={theme[backgroundProperty] !== defaultColors.background}
                onReset={() => change({[backgroundProperty]: DEFAULT_SETTINGS.theme[backgroundProperty], [schemeProperty]: 'Default'})}
            />
            <TextColor
                value={theme[textProperty] === 'auto' ? defaultColors.text : theme[textProperty]}
                onChange={(color) => change({[textProperty]: color, ...NEUTRAL_FILTER_VALUES, [schemeProperty]: 'Default'})}
                canReset={theme[textProperty] !== defaultColors.text}
                onReset={() => change({[textProperty]: DEFAULT_SETTINGS.theme[textProperty], [schemeProperty]: 'Default'})}
            />
            <Scrollbar
                value={theme.scrollbarColor}
                onChange={(color) => change({scrollbarColor: color})}
                onReset={() => change({scrollbarColor: DEFAULT_SETTINGS.theme.scrollbarColor})}
            />
            <SelectionColorEditor
                value={theme.selectionColor}
                onChange={(color) => change({selectionColor: color})}
                onReset={() => change({selectionColor: DEFAULT_SETTINGS.theme.selectionColor})}
            />
        </Array>
    );
}
