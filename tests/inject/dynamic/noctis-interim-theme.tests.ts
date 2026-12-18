import '../support/polyfills';
import {DEFAULT_THEME} from '../../../src/defaults';
import {createOrUpdateDynamicTheme, removeDynamicTheme} from '../../../src/inject/dynamic-theme';
import {multiline} from '../support/test-utils';

function afterNextPaint(): Promise<void> {
    return new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50)));
}

describe('NOCTIS INTERIM THEME', () => {
    beforeEach(() => {
        document.body.innerHTML = multiline(
            '<style>.card { background: white; color: black; }</style>',
            '<div class="card">Interim</div>',
        );
    });

    afterEach(() => {
        removeDynamicTheme();
        document.body.innerHTML = '';
    });

    it('should darken the page immediately and hand over to the full theme after a paint', async () => {
        createOrUpdateDynamicTheme(DEFAULT_THEME, null, false, {allowInterimTheme: true});
        const interimStyle = document.querySelector('[data-noctis-interim]')!;
        expect(interimStyle.textContent).toContain('!important');
        expect(document.querySelector('.darkreader--sync')).toBeNull();
        expect(getComputedStyle(document.querySelector('.card')!).backgroundColor).toBe('rgb(18, 18, 18)');

        await afterNextPaint();
        expect(document.querySelector('.darkreader--sync')).not.toBeNull();
        expect(document.querySelector('[data-noctis-interim]')).toBeNull();
        expect(getComputedStyle(document.querySelector('.card')!).backgroundColor).toBe('rgb(18, 18, 18)');
    });

    it('should not build the full theme if it is turned off before the paint', async () => {
        createOrUpdateDynamicTheme(DEFAULT_THEME, null, false, {allowInterimTheme: true});
        removeDynamicTheme();
        await afterNextPaint();
        expect(document.querySelectorAll('.darkreader').length).toBe(0);
    });

    it('should still build the full theme in a hidden tab, where the browser does not paint', async () => {
        const originalRequestAnimationFrame = window.requestAnimationFrame;
        window.requestAnimationFrame = () => 0;
        try {
            createOrUpdateDynamicTheme(DEFAULT_THEME, null, false, {allowInterimTheme: true});
            await new Promise((resolve) => setTimeout(resolve, 300));
            expect(document.querySelector('.darkreader--sync')).not.toBeNull();
            expect(document.querySelector('[data-noctis-interim]')).toBeNull();
        } finally {
            window.requestAnimationFrame = originalRequestAnimationFrame;
        }
    });

    it('should apply synchronously when the caller does not allow the interim theme', () => {
        createOrUpdateDynamicTheme(DEFAULT_THEME, null, false);
        expect(document.querySelector('.darkreader--sync')).not.toBeNull();
    });
});
