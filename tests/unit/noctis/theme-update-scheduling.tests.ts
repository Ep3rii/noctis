import {decideThemeUpdateTiming, isFrameThemeStale} from '../../../src/background/theme-update-scheduling';

describe('decideThemeUpdateTiming', () => {
    test('a visible tab (active in its window) is updated now', () => {
        expect(decideThemeUpdateTiming({isTabActive: true, onlyUpdateActiveTab: false, isSameHostAsActiveTab: false})).toBe('now');
    });

    test('a background tab is updated only when the user activates it', () => {
        expect(decideThemeUpdateTiming({isTabActive: false, onlyUpdateActiveTab: false, isSameHostAsActiveTab: false})).toBe('when-activated');
    });

    test('a site toggle leaves tabs of other sites untouched', () => {
        expect(decideThemeUpdateTiming({isTabActive: true, onlyUpdateActiveTab: true, isSameHostAsActiveTab: false})).toBe('skip');
        expect(decideThemeUpdateTiming({isTabActive: false, onlyUpdateActiveTab: true, isSameHostAsActiveTab: false})).toBe('skip');
    });

    test('a site toggle still defers background tabs of the same site', () => {
        expect(decideThemeUpdateTiming({isTabActive: false, onlyUpdateActiveTab: true, isSameHostAsActiveTab: true})).toBe('when-activated');
    });
});

describe('isFrameThemeStale', () => {
    test('a frame updated before the latest change is stale', () => {
        expect(isFrameThemeStale(3, 5)).toBe(true);
        expect(isFrameThemeStale(5, 5)).toBe(false);
    });
});
