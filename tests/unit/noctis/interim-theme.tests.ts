import {shouldShowInterimTheme} from '../../../src/inject/dynamic-theme/interim-theme';
import type {InterimThemeContext} from '../../../src/inject/dynamic-theme/interim-theme';

const LATE_ACTIVATION: InterimThemeContext = {
    isInterimThemeAllowed: true,
    isFirstActivation: true,
    hasDocumentHead: true,
    documentReadyState: 'complete',
    isIFrame: false,
};

describe('shouldShowInterimTheme', () => {
    test('a page that was already loaded gets the interim theme on its first activation', () => {
        expect(shouldShowInterimTheme(LATE_ACTIVATION)).toBe(true);
        expect(shouldShowInterimTheme({...LATE_ACTIVATION, documentReadyState: 'interactive'})).toBe(true);
    });

    test('pages still loading keep the existing fallback flow', () => {
        expect(shouldShowInterimTheme({...LATE_ACTIVATION, documentReadyState: 'loading'})).toBe(false);
        expect(shouldShowInterimTheme({...LATE_ACTIVATION, hasDocumentHead: false})).toBe(false);
    });

    test('theme updates (not first activation) are applied directly', () => {
        expect(shouldShowInterimTheme({...LATE_ACTIVATION, isFirstActivation: false})).toBe(false);
    });

    test('frames and callers that need synchronous results do not get it', () => {
        expect(shouldShowInterimTheme({...LATE_ACTIVATION, isIFrame: true})).toBe(false);
        expect(shouldShowInterimTheme({...LATE_ACTIVATION, isInterimThemeAllowed: false})).toBe(false);
    });
});
