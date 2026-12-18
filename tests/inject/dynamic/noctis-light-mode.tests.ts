import '../support/polyfills';
import {DEFAULT_THEME} from '../../../src/defaults';
import {createOrUpdateDynamicTheme, removeDynamicTheme} from '../../../src/inject/dynamic-theme';
import {multiline} from '../support/test-utils';

const LIGHT_THEME = {...DEFAULT_THEME, mode: 0};
const DARK_THEME = {...DEFAULT_THEME, mode: 1};

// Um site escuro típico: fundo quase preto, cartão elevado, texto claro,
// link azul claro e barras de rolagem escuras pedidas por color-scheme.
const DARK_SITE = multiline(
    '<style>',
    '    :root { color-scheme: dark; }',
    '    html, body { background-color: #0f0f0f; color: #f1f1f1; }',
    '    .card { background-color: #272727; }',
    '    a { color: #3ea6ff; }',
    '</style>',
    '<div class="card"><a href="#">Link</a></div>',
);

describe('NOCTIS: modo Claro num site escuro', () => {
    beforeEach(() => {
        document.body.innerHTML = DARK_SITE;
    });

    afterEach(() => {
        removeDynamicTheme();
        document.body.innerHTML = '';
    });

    it('o fundo fica branco e o texto #1f1f1f', () => {
        createOrUpdateDynamicTheme(LIGHT_THEME, null, false);
        expect(getComputedStyle(document.body).backgroundColor).toBe('rgb(255, 255, 255)');
        expect(getComputedStyle(document.body).color).toBe('rgb(31, 31, 31)');
    });

    it('o cartão elevado fica cinza claro, distinto do fundo', () => {
        createOrUpdateDynamicTheme(LIGHT_THEME, null, false);
        const card = getComputedStyle(document.querySelector('.card')!).backgroundColor;
        expect(card).not.toBe('rgb(255, 255, 255)');
        const [r] = card.match(/\d+/g)!.map(Number);
        expect(r).toBeGreaterThan(200);
    });

    it('controles nativos e barras de rolagem também ficam claros', () => {
        createOrUpdateDynamicTheme(LIGHT_THEME, null, false);
        expect(getComputedStyle(document.documentElement).colorScheme).toBe('light');
    });

    it('ao trocar de Escuro para Claro na mesma página, estilos inline também mudam', async () => {
        document.body.innerHTML = '<table><tr><th class="band" style="background-color: #ddd">Faixa</th></tr></table>';
        createOrUpdateDynamicTheme(DARK_THEME, null, false);
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(getComputedStyle(document.querySelector('.band')!).backgroundColor).not.toBe('rgb(221, 221, 221)');
        createOrUpdateDynamicTheme(LIGHT_THEME, null, false);
        await new Promise((resolve) => setTimeout(resolve, 50));
        const [r] = getComputedStyle(document.querySelector('.band')!).backgroundColor.match(/\d+/g)!.map(Number);
        expect(r).toBeGreaterThan(200);
    });

    it('no modo Escuro, o mesmo site fica no fundo calibrado #121212', () => {
        createOrUpdateDynamicTheme(DARK_THEME, null, false);
        expect(getComputedStyle(document.body).backgroundColor).toBe('rgb(18, 18, 18)');
        expect(getComputedStyle(document.body).color).toBe('rgb(241, 241, 241)');
        expect(getComputedStyle(document.documentElement).colorScheme).toBe('dark');
    });
});
