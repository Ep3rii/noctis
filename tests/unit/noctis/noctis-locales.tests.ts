import {readdirSync, readFileSync} from 'node:fs';
import {extname, join, resolve} from 'node:path';

const SOURCE_ROOT_PATH = resolve(__dirname, '../../../src');
const LOCALES_FOLDER_PATH = join(SOURCE_ROOT_PATH, '_locales');
const REFERENCE_LOCALE_FILE_NAME = 'en.config';
const CODE_FILE_EXTENSIONS: readonly string[] = ['.ts', '.tsx', '.json', '.html'];

function readMessageKeys(localeFilePath: string): string[] {
    return readFileSync(localeFilePath, 'utf8')
        .split('\n')
        .filter((lineText) => lineText.startsWith('@'))
        .map((lineText) => lineText.slice(1).trim());
}

function readAllCodeText(folderPath: string): string {
    return readdirSync(folderPath, {withFileTypes: true}).map((entry) => {
        const entryPath = join(folderPath, entry.name);
        if (entry.isDirectory()) {
            return entry.name === '_locales' ? '' : readAllCodeText(entryPath);
        }
        return CODE_FILE_EXTENSIONS.includes(extname(entry.name)) ? readFileSync(entryPath, 'utf8') : '';
    }).join('\n');
}

// Uma mensagem é usada quando aparece como 'chave' / "chave" no código
// (getLocalMessage, chrome.i18n) ou como __MSG_chave__ no manifest.
function isMessageKeyReferenced(messageKey: string, codeText: string): boolean {
    return codeText.includes(`'${messageKey}'`) ||
        codeText.includes(`"${messageKey}"`) ||
        codeText.includes(`__MSG_${messageKey}__`);
}

describe('Noctis locale messages', () => {
    const referenceMessageKeys = readMessageKeys(join(LOCALES_FOLDER_PATH, REFERENCE_LOCALE_FILE_NAME));

    test('every message in en.config is used by the code', () => {
        const codeText = readAllCodeText(SOURCE_ROOT_PATH);
        const unusedMessageKeys = referenceMessageKeys.filter((messageKey) => !isMessageKeyReferenced(messageKey, codeText));
        expect(unusedMessageKeys).toEqual([]);
    });

    test('no locale has messages that en.config does not have', () => {
        const referenceKeySet = new Set(referenceMessageKeys);
        const extraMessageKeysByLocale = readdirSync(LOCALES_FOLDER_PATH)
            .filter((fileName) => fileName.endsWith('.config'))
            .flatMap((fileName) => readMessageKeys(join(LOCALES_FOLDER_PATH, fileName))
                .filter((messageKey) => !referenceKeySet.has(messageKey))
                .map((messageKey) => `${fileName}: ${messageKey}`));
        expect(extraMessageKeysByLocale).toEqual([]);
    });
});
