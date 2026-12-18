import {multiline, timeout} from '../../support/test-utils';

async function loadEnginePage(): Promise<void> {
    await loadTestPage({
        '/': multiline(
            '<!DOCTYPE html>',
            '<html>',
            '<head><style>h1 { color: red; }</style></head>',
            '<body><h1>Site engine</h1></body>',
            '</html>',
        ),
    });
}

async function getRootFilter(): Promise<string> {
    return await pageUtils.evaluateScript(() => getComputedStyle(document.documentElement).filter);
}

// "Modo de geração" do painel vale só para o site atual (siteEngines).
describe('Site generation mode', () => {
    it('should switch this site to the fast filter and back to the default', async () => {
        await loadEnginePage();
        await expectPageStyles(expect, [['body', 'background-color', 'rgb(24, 26, 27)']]);
        expect(await getRootFilter()).toBe('none');

        // O popup de teste fica aberto entre os testes e guarda a aba ativa de
        // quando abriu; uma mudança de configuração faz ele receber a aba atual.
        await popupUtils.click('[data-global-mode="on"]');
        await timeout(300);

        await popupUtils.select('#engine-choice', 'cssFilter');
        await timeout(800);
        expect(await getRootFilter()).toContain('invert');

        await popupUtils.select('#engine-choice', 'auto');
        await timeout(800);
        expect(await getRootFilter()).toBe('none');
        await expectPageStyles(expect, [['body', 'background-color', 'rgb(24, 26, 27)']]);
    });
});
