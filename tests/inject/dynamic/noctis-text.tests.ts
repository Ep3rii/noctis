import '../support/polyfills';
import {DEFAULT_THEME} from '../../../src/defaults';
import {createOrUpdateDynamicTheme, removeDynamicTheme} from '../../../src/inject/dynamic-theme';
import {multiline} from '../support/test-utils';

const PAGE = multiline(
    '<style>',
    '    .tiny { font-size: 10px; }',
    '    .relative { font-size: 0.5em; }',
    '    .big { font-size: 20px; }',
    '</style>',
    '<p class="tiny">Letra miúda</p>',
    '<p class="relative">Letra relativa</p>',
    '<p class="big">Letra grande</p>',
);

function fontSize(selector: string): string {
    return getComputedStyle(document.querySelector(selector)!).fontSize;
}

describe('NOCTIS: melhorar o texto', () => {
    beforeEach(() => {
        document.body.innerHTML = PAGE;
    });

    afterEach(() => {
        removeDynamicTheme();
        document.body.innerHTML = '';
    });

    it('tamanho mínimo sobe só a letra menor que ele', () => {
        createOrUpdateDynamicTheme({...DEFAULT_THEME, minFontSize: 14}, null, false);
        expect(fontSize('.tiny')).toBe('14px');
        expect(fontSize('.relative')).toBe('14px');
        expect(fontSize('.big')).toBe('20px');
    });

    it('desligar o tamanho mínimo devolve o tamanho do site', () => {
        createOrUpdateDynamicTheme({...DEFAULT_THEME, minFontSize: 14}, null, false);
        createOrUpdateDynamicTheme({...DEFAULT_THEME, minFontSize: 0}, null, false);
        expect(fontSize('.tiny')).toBe('10px');
    });

    it('tamanho mínimo vale também para estilos inline, e desligado não muda nada', async () => {
        document.body.innerHTML = '<div style="font-size: 12px"><span class="inline-small" style="font-size: 85%">Inline</span></div>';
        createOrUpdateDynamicTheme({...DEFAULT_THEME, minFontSize: 0}, null, false);
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(fontSize('.inline-small')).toBe('10.2px');
        createOrUpdateDynamicTheme({...DEFAULT_THEME, minFontSize: 14}, null, false);
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(fontSize('.inline-small')).toBe('14px');
    });

    it('espaçamento de leitura vale para parágrafos', () => {
        createOrUpdateDynamicTheme({...DEFAULT_THEME, lineHeight: 1.6}, null, false);
        const paragraph = document.querySelector('.big')!;
        expect(getComputedStyle(paragraph).lineHeight).toBe('32px');
    });
});
