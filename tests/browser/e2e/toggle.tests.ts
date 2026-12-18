import {multiline, timeout} from '../../support/test-utils';
import type {StyleExpectations} from '../globals';

import {syncPopupWithActiveTab} from './popup-sync';

async function expectStyles(styles: StyleExpectations) {
    await expectPageStyles(expect, styles);
}

async function loadBasicPage(header: string) {
    await loadTestPage({
        '/': multiline(
            '<!DOCTYPE html>',
            '<html>',
            '<head>',
            '    <style>',
            '        h1 { color: red; }',
            '    </style>',
            '</head>',
            '<body>',
            `    <h1>${header}</h1>`,
            '    <p>Text</p>',
            '    <a href="#">Link</a>',
            '</body>',
            '</html>',
        ),
    });
}

describe('Toggling the extension', () => {
    // Seletor do site no painel: Ligado | Automático | Desligado, só para o
    // site atual. "Automático" sem agenda configurada segue o sistema.
    const globalOnSelector = '[data-site-mode="on"]';
    const globalAutoSelector = '[data-site-mode="auto"]';
    const globalOffSelector = '[data-site-mode="off"]';

    it('should turn On/Off', async () => {
        await loadBasicPage('Toggle on/off');
        await syncPopupWithActiveTab();

        await expectStyles([
            ['document', 'background-color', 'rgb(18, 18, 18)'],
            ['document', 'color', 'rgb(230, 230, 230)'],
            ['body', 'background-color', 'rgb(18, 18, 18)'],
            ['body', 'color', 'rgb(230, 230, 230)'],
            ['h1', 'color', 'rgb(255, 26, 26)'],
            ['a', 'color', 'rgb(51, 145, 255)'],
        ]);

        await popupUtils.click(globalOffSelector);
        await timeout(500);

        await expectStyles([
            ['document', 'background-color', 'rgba(0, 0, 0, 0)'],
            ['document', 'color', 'rgb(0, 0, 0)'],
            ['body', 'background-color', 'rgba(0, 0, 0, 0)'],
            ['body', 'color', 'rgb(0, 0, 0)'],
            ['h1', 'color', 'rgb(255, 0, 0)'],
            ['a', 'color', 'rgb(0, 0, 238)'],
        ]);

        await popupUtils.click(globalOnSelector);
        await timeout(500);

        await expectStyles([
            ['document', 'background-color', 'rgb(18, 18, 18)'],
            ['document', 'color', 'rgb(230, 230, 230)'],
            ['body', 'background-color', 'rgb(18, 18, 18)'],
            ['body', 'color', 'rgb(230, 230, 230)'],
            ['h1', 'color', 'rgb(255, 26, 26)'],
            ['a', 'color', 'rgb(51, 145, 255)'],
        ]);
    });

    it('should follow system color scheme', async () => {
        await loadBasicPage('Automation (color scheme)');
        await syncPopupWithActiveTab();


        await emulateColorScheme('light');

        await expectStyles([
            ['document', 'background-color', 'rgb(18, 18, 18)'],
            ['document', 'color', 'rgb(230, 230, 230)'],
            ['body', 'background-color', 'rgb(18, 18, 18)'],
            ['body', 'color', 'rgb(230, 230, 230)'],
            ['h1', 'color', 'rgb(255, 26, 26)'],
            ['a', 'color', 'rgb(51, 145, 255)'],
        ]);

        await popupUtils.click(globalAutoSelector);

        await expectStyles([
            ['document', 'background-color', 'rgba(0, 0, 0, 0)'],
            ['document', 'color', 'rgb(0, 0, 0)'],
            ['body', 'background-color', 'rgba(0, 0, 0, 0)'],
            ['body', 'color', 'rgb(0, 0, 0)'],
            ['h1', 'color', 'rgb(255, 0, 0)'],
            ['a', 'color', 'rgb(0, 0, 238)'],
        ]);
        if ((await backgroundUtils.getManifest()).manifest_version === 3) {
            expect(await backgroundUtils.getChromeStorage('session', ['system-color-state'])).toEqual({
                'system-color-state': {wasLastColorSchemeDark: false},
            });
        }

        await emulateColorScheme('dark');

        await expectStyles([
            ['document', 'background-color', 'rgb(18, 18, 18)'],
            ['document', 'color', 'rgb(230, 230, 230)'],
            ['body', 'background-color', 'rgb(18, 18, 18)'],
            ['body', 'color', 'rgb(230, 230, 230)'],
            ['h1', 'color', 'rgb(255, 26, 26)'],
            ['a', 'color', 'rgb(51, 145, 255)'],
        ]);

        await emulateColorScheme('light');

        await expectStyles([
            ['document', 'background-color', 'rgba(0, 0, 0, 0)'],
            ['document', 'color', 'rgb(0, 0, 0)'],
            ['body', 'background-color', 'rgba(0, 0, 0, 0)'],
            ['body', 'color', 'rgb(0, 0, 0)'],
            ['h1', 'color', 'rgb(255, 0, 0)'],
            ['a', 'color', 'rgb(0, 0, 238)'],
        ]);

        await popupUtils.click(globalOnSelector);

        await expectStyles([
            ['document', 'background-color', 'rgb(18, 18, 18)'],
            ['document', 'color', 'rgb(230, 230, 230)'],
            ['body', 'background-color', 'rgb(18, 18, 18)'],
            ['body', 'color', 'rgb(230, 230, 230)'],
            ['h1', 'color', 'rgb(255, 26, 26)'],
            ['a', 'color', 'rgb(51, 145, 255)'],
        ]);

        await emulateColorScheme('dark');
    });

    // Note: this test is relevant only to Firefox and Thunderbird
    it('should ignore color watcher messages from subframes', async () => {
        const darkPageExpectations: StyleExpectations = [
            ['document', 'background-color', 'rgb(18, 18, 18)'],
            ['document', 'color', 'rgb(230, 230, 230)'],
            ['body', 'background-color', 'rgb(18, 18, 18)'],
            ['body', 'color', 'rgb(230, 230, 230)'],
            ['h1', 'color', 'rgb(255, 26, 26)'],
            ['a', 'color', 'rgb(51, 145, 255)'],
        ];

        const lightPageExpectations: StyleExpectations = [
            ['document', 'background-color', 'rgba(0, 0, 0, 0)'],
            ['document', 'color', 'rgb(0, 0, 0)'],
            ['body', 'background-color', 'rgba(0, 0, 0, 0)'],
            ['body', 'color', 'rgb(0, 0, 0)'],
            ['h1', 'color', 'rgb(255, 0, 0)'],
            ['a', 'color', 'rgb(0, 0, 238)'],
        ];

        const darkSubframePageExpectations: StyleExpectations = [
            [['iframe', 'h1'], 'color', 'rgb(255, 26, 26)'],
            [['iframe', 'a'], 'color', 'rgb(51, 145, 255)'],
        ];

        const lightSubframePageExpectations: StyleExpectations = [
            [['iframe', 'h1'], 'color', 'rgb(255, 0, 0)'],
            [['iframe', 'a'], 'color', 'rgb(0, 0, 238)'],
        ];

        let loadSubframe: () => void = () => void(0);
        const loadCompleted = loadTestPage({
            '/': multiline(
                '<!DOCTYPE html>',
                '<html>',
                '<head>',
                '    <style>',
                '        h1 { color: red; }',
                '    </style>',
                '</head>',
                '<body>',
                `    <h1>Color scheme detector</h1>`,
                '    <p>Text</p>',
                '    <a href="#">Link</a>',
                '    <iframe src="/subframe.html" style="color-scheme: light"></iframe>',
                '</body>',
                '</html>',
            ),
            '/subframe.html': async (_, res) => {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/html');

                await new Promise<void>((resolve) => loadSubframe = resolve);

                res.end(
                    multiline(
                        '<!DOCTYPE html>',
                        '<html>',
                        '<head>',
                        '    <style>',
                        '        h1 { color: red; }',
                        '    </style>',
                        '</head>',
                        '<body>',
                        '    <h1>Header</h1>',
                        '    <p>Text</p>',
                        '    <a href="#">Link</a>',
                        '</body>',
                        '</html>',
                    ),
                    'utf8'
                );
            },
        }, {
            waitUntil: 'domcontentloaded',
        });

        await awaitForEvent('ready-/');

        await emulateColorScheme('dark');
        await expectStyles(darkPageExpectations);

        await syncPopupWithActiveTab();
        await popupUtils.click(globalAutoSelector);

        await expectStyles(darkPageExpectations);

        // Finalize page load
        loadSubframe();
        // Top-level page may finish loading only after the subframe has loaded
        await loadCompleted;

        // Ensure that the subframe received its styles
        await expectStyles(darkSubframePageExpectations);
        // Ensure that the parent frame retained its styles
        await expectStyles(darkPageExpectations);

        await emulateColorScheme('light');

        await expectStyles(lightPageExpectations);
        await expectStyles(lightSubframePageExpectations);

        await popupUtils.click(globalOnSelector);

        await expectStyles(darkPageExpectations);

        await emulateColorScheme('dark');
    });

    it('dynamic themes', async () => {
        await loadBasicPage('Dynamic styles');
        // Quando o tema chega com a página já carregada, o tema provisório do
        // Noctis fica alguns ms até o completo assumir; conta-se depois disso.
        for (let attempt = 0; attempt < 40; attempt++) {
            const hasInterimTheme = await pageUtils.evaluateScript(() => Boolean(document.querySelector('[data-noctis-interim]')));
            if (!hasInterimTheme) {
                break;
            }
            await timeout(50);
        }

        const numStyles = await pageUtils.evaluateScript(() => document.styleSheets.length);
        expect(numStyles).toBe(1);
    });
});
