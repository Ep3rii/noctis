import {createHash} from 'node:crypto';

// Regra do Chrome: o ID é o SHA-256 da chave pública (DER), truncado em 32
// dígitos hexadecimais, com cada dígito 0-f mapeado para as letras a-p.
const EXTENSION_ID_HEX_LENGTH = 32;
const LETTER_A_CHAR_CODE = 'a'.charCodeAt(0);

export function computeChromeExtensionIdFromPublicKey(publicKeyBase64: string): string {
    const publicKeyDer = Buffer.from(publicKeyBase64, 'base64');
    const publicKeyHashHex = createHash('sha256').update(publicKeyDer).digest('hex');
    return publicKeyHashHex
        .slice(0, EXTENSION_ID_HEX_LENGTH)
        .split('')
        .map((hexDigit) => String.fromCharCode(LETTER_A_CHAR_CODE + parseInt(hexDigit, 16)))
        .join('');
}
