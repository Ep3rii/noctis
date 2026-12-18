import {DEFAULT_SETTINGS, DEFAULT_THEME} from '../../../../src/defaults';
import type {Theme, UserSettings} from '../../../../src/definitions';
import {migrateLegacySchemeColors} from '../../../../src/utils/legacy-scheme-colors';

const LEGACY_COLORS: Partial<Theme> = {
    darkSchemeBackgroundColor: '#181a1b',
    darkSchemeTextColor: '#e8e6e3',
    lightSchemeBackgroundColor: '#dcdad7',
    lightSchemeTextColor: '#181a1b',
};

const CALIBRATED_COLORS: Partial<Theme> = {
    darkSchemeBackgroundColor: '#121212',
    darkSchemeTextColor: '#e6e6e6',
    lightSchemeBackgroundColor: '#ffffff',
    lightSchemeTextColor: '#1f1f1f',
};

function buildSettings(overrides: Partial<UserSettings> = {}): UserSettings {
    return {...structuredClone(DEFAULT_SETTINGS), ...overrides};
}

describe('migrateLegacySchemeColors', () => {
    it('não muda nada quando as cores já são as calibradas', () => {
        expect(migrateLegacySchemeColors(buildSettings())).toBeNull();
    });

    it('troca as cores padrão antigas do tema geral pelas calibradas', () => {
        const settings = buildSettings({theme: {...DEFAULT_THEME, ...LEGACY_COLORS, brightness: 90}});
        const change = migrateLegacySchemeColors(settings)!;
        expect(change.theme).toEqual({...DEFAULT_THEME, ...CALIBRATED_COLORS, brightness: 90});
    });

    it('troca também nos temas próprios de cada site, sem mexer nos demais ajustes', () => {
        const settings = buildSettings({
            customThemes: [{url: ['youtube.com'], theme: {...DEFAULT_THEME, ...LEGACY_COLORS, brightness: 50, contrast: 50}}],
        });
        const change = migrateLegacySchemeColors(settings)!;
        expect(change.customThemes).toEqual([{url: ['youtube.com'], theme: {...DEFAULT_THEME, ...CALIBRATED_COLORS, brightness: 50, contrast: 50}}]);
    });

    it('preserva cores que o usuário escolheu', () => {
        const chosen = {...DEFAULT_THEME, ...LEGACY_COLORS, darkSchemeBackgroundColor: '#000000'};
        const change = migrateLegacySchemeColors(buildSettings({theme: chosen}))!;
        expect(change.theme!.darkSchemeBackgroundColor).toBe('#000000');
        expect(change.theme!.darkSchemeTextColor).toBe('#e6e6e6');
    });

    it('não devolve listas que não mudaram', () => {
        const settings = buildSettings({theme: {...DEFAULT_THEME, ...LEGACY_COLORS}});
        const change = migrateLegacySchemeColors(settings)!;
        expect(change).not.toHaveProperty('customThemes');
        expect(change).not.toHaveProperty('presets');
    });
});
