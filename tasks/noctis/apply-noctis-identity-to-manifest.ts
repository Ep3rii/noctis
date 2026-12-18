import type {ExtensionManifest, NoctisIdentity, NoctisIdentityBuildOptions} from './noctis-identity-types';

const DEBUG_NAME_SUFFIX = ' (Debug)';

function buildDisplayName(identity: NoctisIdentity, options: NoctisIdentityBuildOptions): string {
    if (options.isDebugBuild) {
        return `${identity.extensionName}${DEBUG_NAME_SUFFIX}`;
    }
    return identity.extensionName;
}

function retitleToolbarAction(toolbarAction: unknown, displayName: string): unknown {
    if (typeof toolbarAction !== 'object' || toolbarAction === null) {
        return toolbarAction;
    }
    return {...toolbarAction, default_title: displayName};
}

// Aplicado por último no build, sobre o manifest já montado por plataforma.
export function applyNoctisIdentityToManifest(baseManifest: ExtensionManifest, identity: NoctisIdentity, options: NoctisIdentityBuildOptions): ExtensionManifest {
    const displayName = buildDisplayName(identity, options);
    const patchedManifest: ExtensionManifest = {
        ...baseManifest,
        name: displayName,
        description: identity.extensionDescription,
        version_name: identity.versionName,
        key: identity.manifestPublicKey,
    };
    // Builds de debug usam versão "1" de propósito, para o Chrome recarregar
    // sem cache; só o build de release recebe a versão real.
    if (!options.isDebugBuild) {
        patchedManifest.version = identity.extensionVersion;
    }
    if ('action' in baseManifest) {
        patchedManifest.action = retitleToolbarAction(baseManifest.action, displayName);
    }
    if ('browser_action' in baseManifest) {
        patchedManifest.browser_action = retitleToolbarAction(baseManifest.browser_action, displayName);
    }
    return patchedManifest;
}
