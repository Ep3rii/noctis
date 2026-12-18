import type {ResolvedSiteMode} from './site-mode';
import {isLocalFile, isPDF} from './url';

export interface SiteDarknessInput {
    url: string;
    siteMode: ResolvedSiteMode;
    // Resultado da automação agora (sistema escuro, horário ou noite no local).
    isAutoDark: boolean;
    isProtected: boolean;
    isInDarkList: boolean;
    isDarkThemeDetected: boolean | null;
    detectDarkTheme: boolean;
    enableForPDF: boolean;
    enableForProtectedPages: boolean;
    isAllowedFileSchemeAccess: boolean;
    // Tema do site no modo Claro (theme.mode === 0).
    isLightTheme: boolean;
}

function isModeDark({mode}: ResolvedSiteMode, isAutoDark: boolean): boolean {
    return mode === 'on' || (mode === 'auto' && isAutoDark);
}

// Decide se o Noctis trata o site agora (escurece ou, no modo Claro, clareia). Usada pelo background (o que
// aplicar na aba) e pelo painel (o que mostrar), para os dois concordarem.
export function isSiteDarkNow(input: SiteDarknessInput): boolean {
    if (!isModeDark(input.siteMode, input.isAutoDark)) {
        return false;
    }
    if (isLocalFile(input.url) && !input.isAllowedFileSchemeAccess) {
        return false;
    }
    if (input.isProtected && !input.enableForProtectedPages) {
        return false;
    }
    if (isPDF(input.url)) {
        return input.enableForPDF;
    }
    // "Ligado" escolhido para o site escurece mesmo um site que já é escuro, e
    // o modo Claro existe justamente para clarear sites escuros.
    if (input.siteMode.isExplicit || input.isLightTheme) {
        return true;
    }
    return !input.isInDarkList && !(input.detectDarkTheme && input.isDarkThemeDetected);
}
