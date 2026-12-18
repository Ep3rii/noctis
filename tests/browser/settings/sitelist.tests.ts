describe('Modifying settings', () => {
    it('Modifying sync settings to contain long list', async () => {
        const newSettings = {
            enabledFor: [] as string[],
            disabledFor: [] as string[],
            syncSettings: true,
        };

        // Cumulative length should be over the browser limit on record size
        for (let i = 0; i < 1000; i ++) {
            newSettings.disabledFor.push(`example${i}.com`);
        }

        await backgroundUtils.changeSettings(newSettings);

        // A lista herdada vira modos por site (Desligado) e precisa caber no
        // armazenamento sincronizado, que tem limite de tamanho por item.
        const extensionData = await backgroundUtils.collectData();
        expect(extensionData.settings.syncSettings).toBe(true);
        expect(extensionData.settings.disabledFor.length).toBe(0);
        expect(extensionData.settings.siteModes.length).toBe(1000);
        expect(extensionData.settings.siteModes[0]).toEqual({url: 'example0.com', mode: 'off'});
    });
});
