import {DEFAULT_SETTINGS} from '../../../src/defaults';
import type {UserSettings} from '../../../src/definitions';
import {validateSettings} from '../../../src/utils/validation';

describe('Noctis settings data', () => {
    test('settings stay on this computer by default (no Chrome account sync)', () => {
        expect(DEFAULT_SETTINGS.syncSettings).toBe(false);
    });

    test('there is a single popup design, so no design preview setting exists', () => {
        expect(Object.keys(DEFAULT_SETTINGS)).not.toContain('previewNewDesign');
    });

    test('importing settings from the original extension drops keys Noctis does not know', () => {
        const importedSettings = {
            ...structuredClone(DEFAULT_SETTINGS),
            fetchNews: true,
            syncSitesFixes: true,
            previewNewestDesign: true,
        } as Partial<UserSettings>;

        const {settings, errors} = validateSettings(importedSettings);

        expect(errors).toEqual([]);
        expect(Object.keys(settings).sort()).toEqual(Object.keys(DEFAULT_SETTINGS).sort());
    });
});
