import {findForbiddenReferencesInSourceTree} from './forbidden-reference-scanner';
import type {ForbiddenReferenceRule} from './forbidden-reference-scanner';
import {resolve} from 'node:path';

const PROJECT_ROOT_PATH = resolve(__dirname, '../../..');

// Código que vai para a extensão (src) e código que a monta (tasks).
const SCANNED_FOLDER_PATHS: readonly string[] = [
    resolve(PROJECT_ROOT_PATH, 'src'),
    resolve(PROJECT_ROOT_PATH, 'tasks'),
];

const OFFICIAL_SERVER_RULE: ForbiddenReferenceRule = {
    ruleName: 'servidores do Dark Reader oficial',
    // O Noctis é independente: nenhuma requisição, link ou atualização pode
    // depender da infraestrutura do projeto original.
    forbiddenPattern: /darkreader\.org|github\.com\/darkreader|githubusercontent\.com\/darkreader|twitter\.com\/darkreaderapp|opencollective\.com\/darkreader/i,
    fileExtensions: ['.ts', '.tsx', '.js', '.json', '.html', '.less', '.config'],
};

// Pega o nome como texto ("Dark Reader", "Dark-Reader") e como prefixo de
// arquivos ou ids ('DarkReader-...'). Identificadores internos como
// isDarkReaderSheet e window.DarkReader ficam de fora de propósito: não são
// vistos pelo usuário e alguns conversam com sites que integram o original.
const ORIGINAL_BRAND_RULE: ForbiddenReferenceRule = {
    ruleName: 'marca "Dark Reader" visível ao usuário',
    forbiddenPattern: /Dark[ -]Reader|['"`]DarkReader-/,
    fileExtensions: ['.ts', '.tsx', '.js', '.json', '.html', '.config'],
};

function findForbiddenReferencesInScannedFolders(rule: ForbiddenReferenceRule): string[] {
    return SCANNED_FOLDER_PATHS.flatMap((folderPath) => findForbiddenReferencesInSourceTree(folderPath, rule, []));
}

describe('Noctis independence from the original project', () => {
    test('source and build code have no reference to official Dark Reader servers', () => {
        expect(findForbiddenReferencesInScannedFolders(OFFICIAL_SERVER_RULE)).toEqual([]);
    });

    test('user-visible text, file names and ids do not use the "Dark Reader" brand', () => {
        expect(findForbiddenReferencesInScannedFolders(ORIGINAL_BRAND_RULE)).toEqual([]);
    });
});
