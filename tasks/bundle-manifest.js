// @ts-check
import {getDestDir, absolutePath} from './paths.js';
import {PLATFORM} from './platform.js';
import * as reload from './reload.js';
import {createTask} from './task.js';
import {readJSON, writeJSON} from './utils.js';
import {applyNoctisIdentityToManifest} from './noctis/apply-noctis-identity-to-manifest.ts';
import {parseNoctisIdentity} from './noctis/parse-noctis-identity.ts';

const NOCTIS_IDENTITY_PATH = 'src/noctis/noctis-identity.json';

async function readNoctisIdentity() {
    const identityPath = absolutePath(NOCTIS_IDENTITY_PATH);
    return parseNoctisIdentity(await readJSON(identityPath), identityPath);
}

async function patchManifest(platform, debug, watch, test) {
    const patched = await readJSON(absolutePath('src/manifest.json'));
    if (debug) {
        patched.version = '1';
        patched.description = `Debug build, platform: ${platform}, watch: ${watch ? 'yes' : 'no'}.`;
    }
    if (debug && !test) {
        patched.permissions.push('tabs');
    }
    if (debug) {
        patched.version_name = 'Debug';
    }
    // Needed to test settings export and CSS theme export via a download
    if (test || debug) {
        patched.permissions.push('downloads');
    }
    return patched;
}

async function manifests({platforms, debug, watch, test}) {
    const enabledPlatforms = Object.values(PLATFORM).filter((platform) => platforms[platform]);
    const noctisIdentity = await readNoctisIdentity();
    for (const platform of enabledPlatforms) {
        const baseManifest = await patchManifest(platform, debug, watch, test);
        const manifest = applyNoctisIdentityToManifest(baseManifest, noctisIdentity, {isDebugBuild: debug});
        const destDir = getDestDir({debug, platform});
        await writeJSON(`${destDir}/manifest.json`, manifest);
    }
}

const bundleManifestTask = createTask(
    'bundle-manifest',
    manifests,
).addWatcher(
    ['src/manifest*.json'],
    async (changedFiles, _, buildPlatforms) => {
        const chrome = changedFiles.some((file) => file.endsWith('manifest.json'));
        const platforms = {};
        for (const platform of Object.values(PLATFORM)) {
            const changed = chrome || changedFiles.some((file) => file.endsWith(`manifest-${platform.replace('-plus', '')}.json`));
            platforms[platform] = changed && buildPlatforms[platform];
        }
        await manifests({platforms, debug: true, watch: true, test: false});
        reload.reload({type: reload.FULL});
    },
);

export default bundleManifestTask;
