// As correções embutidas (INVERT) invertem elementos para o modo escuro. O
// Noctis não altera imagens: mapas, canvas, vídeos e fotos ficam como estão.
// Continuam invertidos os que funcionam como texto — logos, ícones e fórmulas
// escuros de fundo transparente, que sumiriam num fundo escuro.

// Termo no começo de uma palavra do seletor, inclusive em camelCase
// ("StaticMap"); "sitemap" e "discover" não contam.
function hasWordStarting(selector: string, pattern: string): boolean {
    const words = selector.replace(/([a-z])([A-Z])/g, '$1-$2');
    return new RegExp(`(?:^|[^a-z])(?:${pattern})`, 'i').test(words);
}

const LEGIBILITY_TERMS = 'logo|icon|glyph|emoji|symbol|math|formula|katex|mjx|latex|wordmark|svg';
const MEDIA_TERMS = 'map|leaflet|tile|canvas|video|player|iframe|embed|photo|thumb|avatar|picture|gallery|carousel|poster|hero|banner|cover|screenshot';

export function isLegibilityInversion(selector: string): boolean {
    if (hasWordStarting(selector, LEGIBILITY_TERMS)) {
        return true;
    }
    return !hasWordStarting(selector, MEDIA_TERMS);
}
