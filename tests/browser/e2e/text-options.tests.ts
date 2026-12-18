import {multiline, timeout} from '../../support/test-utils';

import {syncPopupWithActiveTab} from './popup-sync';

async function loadTextPage(): Promise<void> {
    await loadTestPage({
        '/': multiline(
            '<!DOCTYPE html>',
            '<html>',
            '<head><style>.tiny { font-size: 10px; } p { color: #808080; }</style></head>',
            '<body><p class="tiny">Letra miúda e cinza</p></body>',
            '</html>',
        ),
    });
}

async function getTinyStyle(): Promise<{fontSize: string; color: string}> {
    return await pageUtils.evaluateScript(() => {
        const style = getComputedStyle(document.querySelector('.tiny')!);
        return {fontSize: style.fontSize, color: style.color};
    });
}

// "Texto" do painel: tamanho mínimo e contraste AAA só para o site atual.
describe('Text options in the panel', () => {
    it('should enlarge tiny text and recolor gray text only when asked', async () => {
        await loadTextPage();
        expect(await getTinyStyle()).toEqual({fontSize: '10px', color: 'rgb(128, 128, 128)'});

        await syncPopupWithActiveTab();

        await popupUtils.select('[data-text-min-size]', '14');
        await timeout(800);
        expect((await getTinyStyle()).fontSize).toBe('14px');

        // #808080 passa em AA (≈4,7:1) e não em AAA (7:1) sobre #121212.
        await popupUtils.click('[data-text-option="strict-contrast"]');
        await timeout(800);
        expect((await getTinyStyle()).color).not.toBe('rgb(128, 128, 128)');

        // Uma mudança de cada vez: o painel monta a próxima a partir das
        // configurações já salvas.
        await popupUtils.select('[data-text-min-size]', '0');
        await timeout(800);
        await popupUtils.click('[data-text-option="strict-contrast"]');
        await timeout(800);
        expect(await getTinyStyle()).toEqual({fontSize: '10px', color: 'rgb(128, 128, 128)'});
    });
});
