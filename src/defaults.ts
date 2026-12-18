import type {Theme, UserSettings} from './definitions';
import {ThemeEngine} from './generators/theme-engines';
import {AutomationMode} from './utils/automation';
import type {ParsedColorSchemeConfig} from './utils/colorscheme-parser';
import {isMacOS, isWindows, isCSSColorSchemePropSupported, isEdge, isMobile} from './utils/platform';

declare const __CHROMIUM_MV3__: boolean;

// Calibração do Noctis: cinzas puros, sem sépia. Escuro ≈ 15,6:1; Claro ≈ 16,1:1.
export const DEFAULT_COLORS = {
    darkScheme: {
        background: '#121212',
        text: '#e6e6e6',
    },
    lightScheme: {
        background: '#ffffff',
        text: '#1f1f1f',
    },
};

export const DEFAULT_THEME: Theme = {
    mode: 1,
    brightness: 100,
    contrast: 100,
    grayscale: 0,
    sepia: 0,
    useFont: false,
    fontFamily: isMacOS ? 'Helvetica Neue' : isWindows ? 'Segoe UI' : 'Open Sans',
    textStroke: 0,
    engine: ThemeEngine.dynamicTheme,
    stylesheet: '',
    darkSchemeBackgroundColor: DEFAULT_COLORS.darkScheme.background,
    darkSchemeTextColor: DEFAULT_COLORS.darkScheme.text,
    lightSchemeBackgroundColor: DEFAULT_COLORS.lightScheme.background,
    lightSchemeTextColor: DEFAULT_COLORS.lightScheme.text,
    scrollbarColor: '',
    selectionColor: 'auto',
    styleSystemControls: __CHROMIUM_MV3__ ? false : !isCSSColorSchemePropSupported,
    lightColorScheme: 'Default',
    darkColorScheme: 'Default',
    immediateModify: false,
    backgroundImages: 'smart',
    photoDimming: 0,
    textContrast: 'aa',
    lineHeight: 0,
    minFontSize: 0,
};

export const DEFAULT_COLORSCHEME: ParsedColorSchemeConfig = {
    light: {
        Default: {
            backgroundColor: DEFAULT_COLORS.lightScheme.background,
            textColor: DEFAULT_COLORS.lightScheme.text,
        },
    },
    dark: {
        Default: {
            backgroundColor: DEFAULT_COLORS.darkScheme.background,
            textColor: DEFAULT_COLORS.darkScheme.text,
        },
    },
};

const filterModeSites = [
    '*.officeapps.live.com',
    '*.sharepoint.com',
    'docs.google.com',
    'onedrive.live.com',
];

export const DEFAULT_SETTINGS: UserSettings = {
    schemeVersion: 0,
    enabled: true,
    theme: DEFAULT_THEME,
    presets: [],
    customThemes: filterModeSites.map((url) => {
        const engine: ThemeEngine = ThemeEngine.cssFilter;
        return {
            url: [url],
            theme: {...DEFAULT_THEME, engine},
            builtIn: true,
        };
    }),
    enabledByDefault: true,
    enabledFor: [],
    disabledFor: [],
    siteModes: [],
    siteEngines: [],
    changeBrowserTheme: false,
    // Noctis é para uso local: a lista de sites só vai para a conta Google se
    // o usuário ligar a sincronização em Opções → Advanced.
    syncSettings: false,
    automation: {
        enabled: isEdge && isMobile ? true : false,
        mode: isEdge && isMobile ? AutomationMode.SYSTEM : AutomationMode.NONE,
        behavior: 'OnOff',
    },
    time: {
        activation: '18:00',
        deactivation: '9:00',
    },
    location: {
        latitude: null,
        longitude: null,
    },
    enableForPDF: true,
    enableForProtectedPages: false,
    enableContextMenus: false,
    detectDarkTheme: true,
};
