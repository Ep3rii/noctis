import {findForbiddenReferencesInSourceTree} from './forbidden-reference-scanner';
import type {ForbiddenReferenceRule} from './forbidden-reference-scanner';
import {resolve} from 'node:path';

const SOURCE_ROOT_PATH = resolve(__dirname, '../../../src');

// src/api é a biblioteca npm herdada; não entra no build da extensão.
const EXCLUDED_SOURCE_FOLDERS: readonly string[] = ['api'];

const OFFICIAL_SERVER_RULE: ForbiddenReferenceRule = {
    ruleName: 'servidores do Dark Reader oficial',
    // O Noctis é independente: nenhuma requisição, link ou atualização pode
    // depender da infraestrutura do projeto original.
    forbiddenPattern: /darkreader\.org|github\.com\/darkreader|githubusercontent\.com\/darkreader|twitter\.com\/darkreaderapp/i,
    fileExtensions: ['.ts', '.tsx', '.json', '.html', '.less', '.config'],
};

const ORIGINAL_BRAND_RULE: ForbiddenReferenceRule = {
    ruleName: 'marca "Dark Reader" visível ao usuário',
    forbiddenPattern: /Dark Reader/i,
    fileExtensions: ['.ts', '.tsx', '.json', '.html', '.config'],
};

describe('Noctis independence from the original project', () => {
    test('source code has no reference to official Dark Reader servers', () => {
        expect(findForbiddenReferencesInSourceTree(SOURCE_ROOT_PATH, OFFICIAL_SERVER_RULE, EXCLUDED_SOURCE_FOLDERS)).toEqual([]);
    });

    test('user-visible code and messages do not show the "Dark Reader" brand', () => {
        expect(findForbiddenReferencesInSourceTree(SOURCE_ROOT_PATH, ORIGINAL_BRAND_RULE, EXCLUDED_SOURCE_FOLDERS)).toEqual([]);
    });
});
