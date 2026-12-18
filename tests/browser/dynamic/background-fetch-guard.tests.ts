import {multiline} from '../../support/test-utils';

// Os servidores de teste rodam em localhost, fora da internet pública: com a
// barreira ligada, CSS de outra porta (outra origem) não pode ser baixado
// pelo background, mas CSS da mesma origem da página continua permitido.
describe('Background fetch guard (production path)', () => {
    beforeEach(async () => {
        await backgroundUtils.setFetchGuardEnabled(true);
    });

    afterEach(async () => {
        await backgroundUtils.setFetchGuardEnabled(false);
    });

    it('should refuse a cross-origin stylesheet from a local network host', async () => {
        await loadTestPage({
            '/': multiline(
                '<!DOCTYPE html>',
                '<html>',
                '<head>',
                `    <link rel="stylesheet" href="${corsURL}/style.css"/>`,
                '</head>',
                '<body>',
                '    <h1>Guarded <strong>style</strong></h1>',
                '</body>',
                '</html>',
            ),
            cors: {
                '/style.css': multiline(
                    'body { background: gray; }',
                    'h1 strong { color: red; }',
                ),
            },
        });

        await expectPageStyles(expect, [
            ['body', 'background-color', 'rgb(128, 128, 128)'],
            ['h1 strong', 'color', 'rgb(255, 0, 0)'],
        ]);
    });

    it('should still override a same-origin stylesheet', async () => {
        await loadTestPage({
            '/': multiline(
                '<!DOCTYPE html>',
                '<html>',
                '<head>',
                '    <link rel="stylesheet" href="style.css"/>',
                '</head>',
                '<body>',
                '    <h1>Same origin <strong>style</strong></h1>',
                '</body>',
                '</html>',
            ),
            '/style.css': multiline(
                'body { background: gray; }',
                'h1 strong { color: red; }',
            ),
        });

        await expectPageStyles(expect, [
            ['body', 'background-color', 'rgb(102, 102, 102)'],
            ['h1 strong', 'color', 'rgb(255, 26, 26)'],
        ]);
    });
});
