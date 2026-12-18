import {resolveShownSiteDarkness} from '../../../../src/ui/popup/noctis-panel/model/pending-moon';

describe('resolveShownSiteDarkness', () => {
    test('without a pending click the moon shows the real state', () => {
        expect(resolveShownSiteDarkness(true, null)).toEqual({isShownDark: true, isApplying: false});
    });

    test('right after a click the moon shows the requested state while the page catches up', () => {
        expect(resolveShownSiteDarkness(false, {requestedDark: true, clickedAtMs: 1000}, 2000)).toEqual({isShownDark: true, isApplying: true});
    });

    test('once the real state matches the request, it stops "applying"', () => {
        expect(resolveShownSiteDarkness(true, {requestedDark: true, clickedAtMs: 1000}, 2000)).toEqual({isShownDark: true, isApplying: false});
    });

    test('a request that never arrives is dropped after the timeout, showing the real state again', () => {
        expect(resolveShownSiteDarkness(false, {requestedDark: true, clickedAtMs: 1000}, 9000)).toEqual({isShownDark: false, isApplying: false});
    });
});
