import {decideThemeUpdateTiming, isFrameThemeStale, isTabAffectedByChange} from '../../../src/background/theme-update-scheduling';

describe('decideThemeUpdateTiming', () => {
    test('a visible tab (active in its window) is updated now', () => {
        expect(decideThemeUpdateTiming({isTabActive: true, isAffectedByChange: true})).toBe('now');
    });

    test('a background tab is updated only when the user activates it', () => {
        expect(decideThemeUpdateTiming({isTabActive: false, isAffectedByChange: true})).toBe('when-activated');
    });

    test('tabs of sites the change does not touch are left alone', () => {
        expect(decideThemeUpdateTiming({isTabActive: true, isAffectedByChange: false})).toBe('skip');
        expect(decideThemeUpdateTiming({isTabActive: false, isAffectedByChange: false})).toBe('skip');
    });
});

describe('isTabAffectedByChange', () => {
    test('a global change (null) affects every tab', () => {
        expect(isTabAffectedByChange('https://a.com/', null)).toBe(true);
    });

    test('a site change affects only tabs of those sites', () => {
        expect(isTabAffectedByChange('https://www.youtube.com/watch', ['www.youtube.com'])).toBe(true);
        expect(isTabAffectedByChange('https://example.org/', ['www.youtube.com'])).toBe(false);
    });
});

describe('isFrameThemeStale', () => {
    test('a frame updated before the latest change is stale', () => {
        expect(isFrameThemeStale(3, 5)).toBe(true);
        expect(isFrameThemeStale(5, 5)).toBe(false);
    });
});
