// @ts-check
import process from 'node:process';

import bundleCSS from './bundle-css.js';
import bundleHTML from './bundle-html.js';
import bundleJS from './bundle-js.js';
import bundleLocales from './bundle-locales.js';
import bundleManifest from './bundle-manifest.js';
import clean from './clean.js';
import codeStyle from './code-style.js';
import copy from './copy.js';
import saveLog from './log.js';
import {PLATFORM} from './platform.js';
import * as reload from './reload.js';
import {runTasks} from './task.js';
import {log, pathExistsSync} from './utils.js';
import zip from './zip.js';

const standardTask = [
    clean,
    bundleHTML,
    bundleJS,
    bundleCSS,
    bundleLocales,
    bundleManifest,
    copy,
    saveLog,
];

const buildTask = [
    ...standardTask,
    codeStyle,
    zip,
];

async function build({platforms, debug, watch, log: logging, test}) {
    log.ok('BUILD');
    try {
        await runTasks(debug ? standardTask : buildTask, {platforms, debug, watch, log: logging, test, version: false});
        if (watch) {
            standardTask.forEach((task) => task.watch(platforms));
            reload.reload({type: reload.FULL});
            log.ok('Watching...');
        } else {
            log.ok('MISSION PASSED! RESPECT +');
        }
    } catch (err) {
        console.log(err);
        log.error(`MISSION FAILED!`);
        process.exit(13);
    }
}

async function run({release, debug, platforms, watch, log, test}) {
    const hasAnyPlatform = Object.keys(platforms).some((platform) => platforms[platform]);
    if (release && hasAnyPlatform) {
        await build({platforms, debug: false, watch: false, log: null, test: false});
    }
    if (debug && hasAnyPlatform) {
        await build({platforms, debug, watch, log, test});
    }
}

function getParams(args) {
    const argMap = {
        '--chrome': PLATFORM.CHROMIUM_MV2,
        '--chrome-mv2': PLATFORM.CHROMIUM_MV2,
        '--chrome-mv3': PLATFORM.CHROMIUM_MV3,
        '--chrome-plus': PLATFORM.CHROMIUM_MV2_PLUS,
        '--chrome-mv3-plus': PLATFORM.CHROMIUM_MV3_PLUS,
        '--firefox': PLATFORM.FIREFOX_MV2,
        '--firefox-mv2': PLATFORM.FIREFOX_MV2,
        '--firefox-mv3': PLATFORM.FIREFOX_MV3,
        '--thunderbird': PLATFORM.THUNDERBIRD,
    };
    const platforms = {
        [PLATFORM.CHROMIUM_MV2]: false,
        [PLATFORM.CHROMIUM_MV2_PLUS]: false,
        [PLATFORM.CHROMIUM_MV3]: false,
        [PLATFORM.CHROMIUM_MV3_PLUS]: false,
        [PLATFORM.FIREFOX_MV2]: false,
        [PLATFORM.THUNDERBIRD]: false,
    };
    let allPlatforms = true;
    for (const arg of args) {
        if (argMap[arg]) {
            platforms[argMap[arg]] = true;
            allPlatforms = false;
        }
    }
    if ((args.includes('--chrome') || args.includes('--chrome-mv2')) && args.includes('--plus')) {
        platforms[PLATFORM.CHROMIUM_MV2] = false;
        platforms[PLATFORM.CHROMIUM_MV2_PLUS] = true;
    }
    if (args.includes('--chrome-mv3') && args.includes('--plus')) {
        platforms[PLATFORM.CHROMIUM_MV3] = false;
        platforms[PLATFORM.CHROMIUM_MV3_PLUS] = true;
    }
    if (allPlatforms) {
        Object.keys(platforms).forEach((platform) => platforms[platform] = true);
    }

    // TODO(Anton): remove me
    if (platforms[PLATFORM.FIREFOX_MV3]) {
        platforms[PLATFORM.FIREFOX_MV3] = false;
        console.log('Firefox MV3 build is not supported yet');
    }

    if (!pathExistsSync('./src/plus/')) {
        platforms[PLATFORM.CHROMIUM_MV2_PLUS] = false;
        platforms[PLATFORM.CHROMIUM_MV3_PLUS] = false;
    }

    const release = args.includes('--release');
    const debug = args.includes('--debug');
    const watch = args.includes('--watch');
    const logInfo = watch && args.includes('--log-info');
    const logWarn = watch && args.includes('--log-warn');
    const logAssert = watch && args.includes('--log-assert');
    const log = logWarn ? 'warn' : (logInfo ? 'info' : (logAssert ? 'assert' : null));
    const test = args.includes('--test');

    return {release, debug, platforms, watch, log, test};
}

const args = process.argv.slice(2);
const params = getParams(args);
run(params);
