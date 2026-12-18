// Identidade do Noctis no Chrome. Fonte de verdade: src/noctis/noctis-identity.json.
export interface NoctisIdentity {
    extensionName: string;
    extensionDescription: string;
    // Campo "version" do manifest: o Chrome só aceita de 1 a 4 números
    // separados por ponto.
    extensionVersion: string;
    // Texto livre exibido em chrome://extensions.
    versionName: string;
    // Chave pública RSA (DER/SPKI em base64). Fixa o ID da extensão
    // descompactada, independente da pasta de onde ela é carregada.
    manifestPublicKey: string;
    expectedExtensionId: string;
}

export interface NoctisIdentityBuildOptions {
    isDebugBuild: boolean;
}

export type ExtensionManifest = Record<string, unknown>;
