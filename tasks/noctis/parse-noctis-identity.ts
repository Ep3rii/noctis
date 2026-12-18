import type {NoctisIdentity} from './noctis-identity-types';

const CHROME_EXTENSION_ID_PATTERN = /^[a-p]{32}$/;
const CHROME_EXTENSION_VERSION_PATTERN = /^\d+(\.\d+){0,3}$/;

const REQUIRED_TEXT_FIELDS: ReadonlyArray<keyof NoctisIdentity> = [
    'extensionName',
    'extensionDescription',
    'extensionVersion',
    'versionName',
    'manifestPublicKey',
    'expectedExtensionId',
];

function describeReceivedValue(receivedValue: unknown): string {
    if (receivedValue === undefined) {
        return 'undefined';
    }
    return `${JSON.stringify(receivedValue)} (${typeof receivedValue})`;
}

function readRequiredTextField(rawIdentity: Record<string, unknown>, fieldName: keyof NoctisIdentity, sourceLabel: string): string {
    const fieldValue = rawIdentity[fieldName];
    if (typeof fieldValue === 'string' && fieldValue.trim() !== '') {
        return fieldValue;
    }
    throw new Error(`Identidade do Noctis inválida em ${sourceLabel}: campo "${fieldName}" deve ser texto não vazio; recebido ${describeReceivedValue(fieldValue)}.`);
}

function assertFieldMatchesPattern(fieldName: keyof NoctisIdentity, fieldValue: string, pattern: RegExp, expectedFormat: string, sourceLabel: string): void {
    if (pattern.test(fieldValue)) {
        return;
    }
    throw new Error(`Identidade do Noctis inválida em ${sourceLabel}: campo "${fieldName}" deve ter ${expectedFormat}; recebido ${JSON.stringify(fieldValue)}.`);
}

export function parseNoctisIdentity(rawIdentity: unknown, sourceLabel: string): NoctisIdentity {
    if (typeof rawIdentity !== 'object' || rawIdentity === null || Array.isArray(rawIdentity)) {
        throw new Error(`Identidade do Noctis inválida em ${sourceLabel}: esperado um objeto JSON; recebido ${describeReceivedValue(rawIdentity)}.`);
    }
    const identityRecord = rawIdentity as Record<string, unknown>;
    const [extensionName, extensionDescription, extensionVersion, versionName, manifestPublicKey, expectedExtensionId] =
        REQUIRED_TEXT_FIELDS.map((fieldName) => readRequiredTextField(identityRecord, fieldName, sourceLabel));

    assertFieldMatchesPattern('extensionVersion', extensionVersion, CHROME_EXTENSION_VERSION_PATTERN, '1 a 4 números separados por ponto', sourceLabel);
    assertFieldMatchesPattern('expectedExtensionId', expectedExtensionId, CHROME_EXTENSION_ID_PATTERN, '32 letras entre a e p', sourceLabel);
    return {extensionName, extensionDescription, extensionVersion, versionName, manifestPublicKey, expectedExtensionId};
}
