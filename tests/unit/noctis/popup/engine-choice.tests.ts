import {ThemeEngine} from '../../../../src/generators/theme-engines';
import {describeDefaultEngineChoice, ENGINE_CHOICE_OPTIONS, getSiteEngineChoice} from '../../../../src/ui/engine-choice-options';

describe('engine choice', () => {
    test('a site without override shows "auto"', () => {
        expect(getSiteEngineChoice([], 'https://example.com/')).toBe('auto');
    });

    test('a site with override shows its engine', () => {
        expect(getSiteEngineChoice([{url: 'example.com', engine: ThemeEngine.cssFilter}], 'https://example.com/')).toBe(ThemeEngine.cssFilter);
    });

    test('offers "auto" first and every engine once, each with its own message', () => {
        expect(ENGINE_CHOICE_OPTIONS.map(({choice}) => choice)).toEqual(['auto', ThemeEngine.dynamicTheme, ThemeEngine.cssFilter, ThemeEngine.svgFilter, ThemeEngine.staticTheme]);
        expect(new Set(ENGINE_CHOICE_OPTIONS.map(({messageKey}) => messageKey)).size).toBe(ENGINE_CHOICE_OPTIONS.length);
    });

    test('"default" is labelled with the engine actually in use', () => {
        expect(describeDefaultEngineChoice(ThemeEngine.dynamicTheme)).toEqual({messageKey: 'engine_choice_default', engineMessageKey: 'engine_choice_balanced'});
        expect(describeDefaultEngineChoice(ThemeEngine.cssFilter)).toEqual({messageKey: 'engine_choice_default', engineMessageKey: 'engine_choice_fast'});
    });
});
