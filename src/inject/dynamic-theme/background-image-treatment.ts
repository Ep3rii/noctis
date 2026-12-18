// Decide o que o motor dinâmico faz com uma imagem de fundo. Antes ficava
// embutido em getBgImageModifier; extraído para ser testável e configurável
// pelo usuário (Configurações → Imagens e fundos).
export type BackgroundImagesMode = 'smart' | 'preserve' | 'dim';

export type BackgroundImageTreatment =
    | 'invert-icon'
    | 'dim-light'
    | 'keep';

export interface BackgroundImageTraits {
    isDark: boolean;
    isLight: boolean;
    isTransparent: boolean;
    width: number;
}

const DARK_MODE = 1;
const MIN_ICON_WIDTH = 3;

// Imagens não são alteradas. A exceção é o ícone transparente da mesma cor do
// fundo do modo (escuro no Escuro, claro no Claro): ele funciona como texto e
// sumiria; por isso é invertido. Fotos e imagens opacas ficam como estão.
function isIconThatWouldVanish(traits: BackgroundImageTraits, themeMode: number): boolean {
    if (!traits.isTransparent || traits.width < MIN_ICON_WIDTH) {
        return false;
    }
    return themeMode === DARK_MODE ? traits.isDark : traits.isLight;
}

function decideSmartTreatment(traits: BackgroundImageTraits, themeMode: number): BackgroundImageTreatment {
    return isIconThatWouldVanish(traits, themeMode) ? 'invert-icon' : 'keep';
}

// "Escurecer", escolhido pelo usuário: imagens claras opacas ficam mais
// escuras no modo Escuro; no Claro, vale o mesmo que "smart".
function decideDimTreatment(traits: BackgroundImageTraits, themeMode: number): BackgroundImageTreatment {
    if (themeMode !== DARK_MODE || isIconThatWouldVanish(traits, themeMode)) {
        return decideSmartTreatment(traits, themeMode);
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
