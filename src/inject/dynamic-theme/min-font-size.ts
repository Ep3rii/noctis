// Tamanho mínimo da fonte: "font-size: X" vira "font-size: max(N px, X)". Em
// font-size, em e % já se referem ao elemento pai, então o valor original
// mantém o sentido dentro de max(). Devolve '' quando não há o que mudar: o
// motor não escreve declarações vazias.

// Palavras-chave absolutas com os tamanhos padrão do Chrome.
const ABSOLUTE_SIZE_KEYWORDS_PX: Readonly<Record<string, number>> = {
    'xx-small': 9,
    'x-small': 10,
    'small': 13,
    'medium': 16,
    'large': 18,
    'x-large': 24,
    'xx-large': 32,
    'xxx-large': 48,
};

// smaller e larger seguem a proporção que o Chrome usa entre tamanhos (1,2).
const RELATIVE_SIZE_KEYWORDS: Readonly<Record<string, string>> = {
    smaller: '0.833em',
    larger: '1.2em',
};

// Tamanho zero esconde o texto de propósito (leitores de tela, truques de layout).
const ZERO_SIZE = /^0(?:\.0+)?(?:px|em|rem|%|pt)?$/;

function toMaxOperand(value: string): string | null {
    const keywordSize = ABSOLUTE_SIZE_KEYWORDS_PX[value];
    if (keywordSize !== undefined) {
        return `${keywordSize}px`;
    }
    if (RELATIVE_SIZE_KEYWORDS[value]) {
        return RELATIVE_SIZE_KEYWORDS[value];
    }
    if (ZERO_SIZE.test(value)) {
        return null;
    }
    // Globais (inherit, initial...) ficam como estão.
    return /^[a-z-]+$/i.test(value) ? null : value;
}

export function applyMinFontSize(value: string, minFontSizePx: number): string {
    if (minFontSizePx <= 0) {
        return '';
    }
    const operand = toMaxOperand(value.trim());
    return operand ? `max(${minFontSizePx}px, ${operand})` : '';
}
