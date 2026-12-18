import {findForbiddenReferencesInSourceTree} from './forbidden-reference-scanner';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const PROJECT_ROOT_PATH = resolve(__dirname, '../../..');

// tasks/bundle-manifest.js importa arquivos .ts direto; o Node só remove os
// tipos sozinho a partir da 22.18. Versões anteriores quebram o build.
const MINIMUM_NODE_VERSION_WITH_TYPE_STRIPPING: readonly number[] = [22, 18];

function parseVersionNumbers(versionText: string): number[] {
    return versionText.replace(/^[^\d]*/, '').split('.').map((versionPart) => parseInt(versionPart, 10));
}

function isVersionAtLeast(versionNumbers: readonly number[], minimumVersion: readonly number[]): boolean {
    const [major, minor = 0] = versionNumbers;
    const [minimumMajor, minimumMinor] = minimumVersion;
    return major > minimumMajor || (major === minimumMajor && minor >= minimumMinor);
}

describe('Noctis toolchain requirements', () => {
    test('package.json declares the minimum Node version with type stripping', () => {
        const packageManifest = JSON.parse(readFileSync(resolve(PROJECT_ROOT_PATH, 'package.json'), 'utf8'));
        expect(packageManifest.engines?.node).toBe('>=22.18');
    });

    test('.nvmrc points to a Node version that satisfies the minimum', () => {
        const nvmrcVersionText = readFileSync(resolve(PROJECT_ROOT_PATH, '.nvmrc'), 'utf8').trim();
        expect(isVersionAtLeast(parseVersionNumbers(nvmrcVersionText), MINIMUM_NODE_VERSION_WITH_TYPE_STRIPPING)).toBe(true);
    });

    test('the only build target is Chrome MV3', () => {
        const platformModuleText = readFileSync(resolve(PROJECT_ROOT_PATH, 'tasks/platform.js'), 'utf8');
        const declaredPlatformNames = Array.from(platformModuleText.matchAll(/^\s+([A-Z0-9_]+):/gm), (match) => match[1]);
        expect(declaredPlatformNames).toEqual(['CHROMIUM_MV3']);
    });

    test('no code references the paid "Plus" edition of the original project', () => {
        const plusReferenceRule = {
            ruleName: 'edição Plus do projeto original',
            forbiddenPattern: /__PLUS__|@plus\/|MV[23]_PLUS|previewNewestDesign|--plus/,
            fileExtensions: ['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.less'],
        };
        // tests/unit/noctis fica de fora: este próprio teste contém o padrão.
        const scannedFolders: ReadonlyArray<[string, string[]]> = [
            ['src', []],
            ['tasks', []],
            ['tests/unit', ['noctis']],
            ['tests/inject', ['coverage']],
            ['tests/browser', ['coverage']],
        ];
        const plusReferences = scannedFolders.flatMap(([folderName, excludedFolderNames]) =>
            findForbiddenReferencesInSourceTree(resolve(PROJECT_ROOT_PATH, folderName), plusReferenceRule, excludedFolderNames));
        expect(plusReferences).toEqual([]);
    });
});
