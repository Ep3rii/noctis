import type {CustomSiteConfig, Theme, UserSettings} from '../../../../definitions';
import {getURLHostOrProtocol, isURLInList} from '../../../../utils/url';

// Todo ajuste do painel vale só para o site atual: o primeiro ajuste cria o
// tema do site a partir do tema padrão; os seguintes alteram só esse tema.
export function hasSiteTheme(customThemes: readonly CustomSiteConfig[], tabUrl: string): boolean {
    return customThemes.some(({url}) => isURLInList(tabUrl, url));
}

export function buildSiteThemeChange(settings: Pick<UserSettings, 'customThemes' | 'theme'>, tabUrl: string, config: Partial<Theme>): Partial<UserSettings> {
    if (!hasSiteTheme(settings.customThemes, tabUrl)) {
        const siteTheme: CustomSiteConfig = {url: [getURLHostOrProtocol(tabUrl)], theme: {...settings.theme, ...config}};
        return {customThemes: [...settings.customThemes, siteTheme]};
    }
    return {
        customThemes: settings.customThemes.map((siteConfig) => (
            isURLInList(tabUrl, siteConfig.url) ? {...siteConfig, theme: {...siteConfig.theme, ...config}} : siteConfig
        )),
    };
}

export function buildSiteThemeReset(customThemes: readonly CustomSiteConfig[], tabUrl: string): Partial<UserSettings> {
    return {customThemes: customThemes.filter(({url}) => !isURLInList(tabUrl, url))};
}
