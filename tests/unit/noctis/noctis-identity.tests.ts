import {applyNoctisIdentityToManifest} from '../../../tasks/noctis/apply-noctis-identity-to-manifest';
import {computeChromeExtensionIdFromPublicKey} from '../../../tasks/noctis/compute-chrome-extension-id';
import {parseNoctisIdentity} from '../../../tasks/noctis/parse-noctis-identity';
import type {NoctisIdentity} from '../../../tasks/noctis/noctis-identity-types';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const NOCTIS_IDENTITY_FILE_PATH = resolve(__dirname, '../../../src/noctis/noctis-identity.json');

function buildValidNoctisIdentityFixture(): NoctisIdentity {
    return {
        extensionName: 'Noctis',
        extensionDescription: 'Modo escuro para todos os sites.',
        extensionVersion: '1.0.0',
        versionName: '1.0.0',
        manifestPublicKey: 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA',
        expectedExtensionId: 'abcdefghijklmnopabcdefghijklmnop',
    };
}

function buildBaseManifestFixture(): Record<string, unknown> {
    return {
        manifest_version: 3,
        name: 'Placeholder',
        version: '4.9.135',
        description: '__MSG_extension_description__',
        action: {default_title: 'Placeholder', default_popup: 'ui/popup/index.html'},
    };
}

describe('parseNoctisIdentity', () => {
    test('accepts a complete identity object', () => {
        const identity = buildValidNoctisIdentityFixture();
        expect(parseNoctisIdentity(identity, 'fixture')).toEqual(identity);
    });

    test('rejects a non-object value with the received type in the message', () => {
        expect(() => parseNoctisIdentity('texto', 'fixture.json')).toThrow(/fixture\.json.*objeto JSON.*string/);
    });

    test('rejects a missing field naming the field and the source', () => {
        const identity: Partial<NoctisIdentity> = buildValidNoctisIdentityFixture();
        delete identity.extensionName;
        expect(() => parseNoctisIdentity(identity, 'fixture.json')).toThrow(/fixture\.json.*"extensionName".*texto não vazio.*undefined/);
    });

    test('rejects a malformed extension id showing the received value', () => {
        const identity = {...buildValidNoctisIdentityFixture(), expectedExtensionId: 'ABC'};
        expect(() => parseNoctisIdentity(identity, 'fixture.json')).toThrow(/"expectedExtensionId".*32 letras entre a e p.*"ABC"/);
    });

    test('rejects a version Chrome would refuse, showing the expected format', () => {
        const identity = {...buildValidNoctisIdentityFixture(), extensionVersion: '1.0.0-beta'};
        expect(() => parseNoctisIdentity(identity, 'fixture.json')).toThrow(/"extensionVersion".*1 a 4 números separados por ponto.*"1\.0\.0-beta"/);
    });
});

describe('computeChromeExtensionIdFromPublicKey', () => {
    test('derives the id Chrome assigns to a known public key', () => {
        // Chave pública e ID publicados do Dark Reader na Chrome Web Store.
        const knownPublicKey = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqBY2tfTtJYiVMirbII2r3WofqCDaxS2zwPddSsgxUWKRm/MW/ymL2ZaP24MmwnegGIoxHkBVyi4cps4/q76c98ViyijoQvdJjAv3ZtUOwbWlYnZ5pU6gPCeZrScHxoTJdxxJJ30DZpMc6qsc3yJVQJlABG2FQFPrhPEGFLP9sCq/M7pY1xH++KsG+jYLB6cU3ItvZ4zntUXRwG2ZBx+XZelsd6FdkVXbDXj/47TNk2Qq8PAqyiK45GgQ+KJjuISAo89ip1xI4tONLCjSHPinD3nz6HiMikQzwn4L8SsB4Wy7rBhMhPRGIWbwHed+L+W3LXhB05Lhwk0YxuOb7QNWRQIDAQAB';
        expect(computeChromeExtensionIdFromPublicKey(knownPublicKey)).toBe('eimadpbcbfnmbkopoojfekhnkhdbieeh');
    });
});

describe('applyNoctisIdentityToManifest', () => {
    test('replaces name, title, description, version and adds key and version_name', () => {
        const identity = buildValidNoctisIdentityFixture();
        const patchedManifest = applyNoctisIdentityToManifest(buildBaseManifestFixture(), identity, {isDebugBuild: false});

        expect(patchedManifest.name).toBe('Noctis');
        expect(patchedManifest.description).toBe('Modo escuro para todos os sites.');
        expect(patchedManifest.version).toBe('1.0.0');
        expect(patchedManifest.version_name).toBe('1.0.0');
        expect(patchedManifest.key).toBe(identity.manifestPublicKey);
        expect(patchedManifest.action).toEqual({default_title: 'Noctis', default_popup: 'ui/popup/index.html'});
    });

    test('marks debug builds in the name so they are not mistaken for release', () => {
        const patchedManifest = applyNoctisIdentityToManifest(buildBaseManifestFixture(), buildValidNoctisIdentityFixture(), {isDebugBuild: true});
        expect(patchedManifest.name).toBe('Noctis (Debug)');
    });

    test('keeps the debug version chosen by the build so reloads are not cached', () => {
        const debugManifest = {...buildBaseManifestFixture(), version: '1'};
        const patchedManifest = applyNoctisIdentityToManifest(debugManifest, buildValidNoctisIdentityFixture(), {isDebugBuild: true});
        expect(patchedManifest.version).toBe('1');
    });

    test('does not mutate the base manifest object', () => {
        const baseManifest = buildBaseManifestFixture();
        applyNoctisIdentityToManifest(baseManifest, buildValidNoctisIdentityFixture(), {isDebugBuild: false});
        expect(baseManifest.name).toBe('Placeholder');
    });
});

describe('src/noctis/noctis-identity.json', () => {
    test('is valid and its public key produces the declared extension id', () => {
        const rawIdentity: unknown = JSON.parse(readFileSync(NOCTIS_IDENTITY_FILE_PATH, 'utf8'));
        const identity = parseNoctisIdentity(rawIdentity, NOCTIS_IDENTITY_FILE_PATH);
        expect(computeChromeExtensionIdFromPublicKey(identity.manifestPublicKey)).toBe(identity.expectedExtensionId);
    });
});
