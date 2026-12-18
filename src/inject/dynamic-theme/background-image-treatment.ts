// Decide o que o motor dinâmico faz com uma imagem de fundo. Antes ficava
// embutido em getBgImageModifier; extraído para ser testável e configurável
// pelo usuário (Configurações → Imagens e fundos).
export type BackgroundImagesMode = 'smart' | 'preserve' | 'dim';

export type BackgroundImageTreatment =
    | 'hide'
    | 'invert-dark'
    | 'solid-color'
    | 'invert-light'
    | 'dim-light'
    | 'keep';

export interface BackgroundImageTraits {
    isDark: boolean;
    isLight: boolean;
    isTransparent: boolean;
    isLarge: boolean;
    width: number;
    hasSolidColor: boolean;
    hasDataURL: boolean;
}

const DARK_MODE = 1;

// Ícones escuros com fundo transparente somem numa página escura; por isso
// são invertidos também no modo "dim".
function isDarkTransparentIcon(traits: BackgroundImageTraits): boolean {
    return traits.isDark && traits.isTransparent && traits.width > 2;
}

function decideSmartTreatment(traits: BackgroundImageTraits, themeMode: number): BackgroundImageTreatment {
    if (themeMode !== DARK_MODE) {
        return traits.isLight && traits.hasDataURL ? 'dim-light' : 'keep';
    }
    if (traits.isLarge && traits.isLight && !traits.isTransparent) {
        return 'hide';
    }
    if (isDarkTransparentIcon(traits)) {
        return 'invert-dark';
    }
    if (traits.isLight && !traits.isTransparent) {
        return traits.hasSolidColor ? 'solid-color' : 'invert-light';
    }
    return 'keep';
}

function decideDimTreatment(traits: BackgroundImageTraits, themeMode: number): BackgroundImageTreatment {
    if (themeMode !== DARK_MODE) {
        return decideSmartTreatment(traits, themeMode);
    }
    if (isDarkTransparentIcon(traits)) {
        return 'invert-dark';
    }
    return traits.isLight && !traits.isTransparent ? 'dim-light' : 'keep';
}

export function decideBackgroundImageTreatment(traits: BackgroundImageTraits, mode: BackgroundImagesMode, themeMode: number): BackgroundImageTreatment {
    if (mode === 'preserve') {
        return 'keep';
    }
    if (mode === 'dim') {
        return decideDimTreatment(traits, themeMode);
    }
    return decideSmartTreatment(traits, themeMode);
}
