// A página de Configurações é desenhada inteira pelo malevic; um erro de
// desenho (como um número solto no JSX) cortava a página sem nenhum aviso.
describe('Settings page', () => {
    it('should render every section without runtime errors', async () => {
        const {result, pageErrors} = await inspectExtensionPage('/ui/options/index.html', () => ({
            sectionIds: Array.from(document.querySelectorAll('.settings-section')).map((section) => section.id),
            hasPhotoDimmingControl: Boolean(document.querySelector('.appearance-field__range')),
            hasDefaultEngineSelect: document.querySelectorAll('.appearance-field__select').length >= 2,
        }));

        expect(pageErrors).toEqual([]);
        expect(result.sectionIds).toEqual(['geral', 'aparencia', 'sites', 'automacao', 'atalhos', 'avancado', 'sobre']);
        expect(result.hasPhotoDimmingControl).toBe(true);
        expect(result.hasDefaultEngineSelect).toBe(true);
    });
});
