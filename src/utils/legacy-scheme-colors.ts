import type {Theme, UserSettings} from '../definitions';

type SchemeColorKey = 'darkSchemeBackgroundColor' | 'darkSchemeTextColor' | 'lightSchemeBackgroundColor' | 'lightSchemeTextColor';

// Padrões herdados (bege e cinza-azulado) e os calibrados que os substituem.
// Uma cor diferente da antiga foi escolhida pelo usuário e fica como está.
const CALIBRATION: ReadonlyArray<{key: SchemeColorKey; legacy: string; calibrated: string}> = [
    {key: 'darkSchemeBackgroundColor', legacy: '#181a1b', calibrated: '#121212'},
    {key: 'darkSchemeTextColor', legacy: '#e8e6e3', calibrated: '#e6e6e6'},
    {key: 'lightSchemeBackgroundColor', legacy: '#dcdad7', calibrated: '#ffffff'},
    {key: 'lightSchemeTextColor', legacy: '#181a1b', calibrated: '#1f1f1f'},
];

function calibrateTheme(theme: Theme): Theme | null {
    const changes: Partial<Theme> = {};
    CALIBRATION.forEach(({key, legacy, calibrated}) => {
        if (theme[key]?.toLowerCase() === legacy) {
            changes[key] = calibrated;
        }
    });
    return Object.keys(changes).length > 0 ? {...theme, ...changes} : null;
}

function calibrateList<T extends {theme: Theme}>(entries: readonly T[]): T[] | null {
    let hasChanged = false;
    const calibrated = entries.map((entry) => {
        const theme = calibrateTheme(entry.theme);
        if (!theme) {
            return entry;
        }
        hasChanged = true;
        return {...entry, theme};
    });
    return hasChanged ? calibrated : null;
}

// Configurações salvas antes da 1.6.0 guardam as cores padrão antigas em cada
// tema e passariam por cima da calibração; devolve só o que precisa mudar.
export function migrateLegacySchemeColors(settings: Pick<UserSettings, 'theme' | 'customThemes' | 'presets'>): Partial<UserSettings> | null {
    const change: Partial<UserSettings> = {};
    const theme = calibrateTheme(settings.theme);
    if (theme) {
        change.theme = theme;
    }
    const customThemes = calibrateList(settings.customThemes);
    if (customThemes) {
        change.customThemes = customThemes;
    }
    const presets = calibrateList(settings.presets);
    if (presets) {
        change.presets = presets;
    }
    return Object.keys(change).length > 0 ? change : null;
}
