import {buildDefaultSiteModeChange, buildSiteModeChange, getDefaultSiteMode, resolveSiteMode, upsertSiteModeEntry} from '../../../../src/utils/site-mode';
import type {SiteModeOverride} from '../../../../src/utils/site-mode';
import {AutomationMode} from '../../../../src/utils/automation';

const YOUTUBE_OFF: SiteModeOverride = {url: 'www.youtube.com', mode: 'off'};
const OTHER_AUTO: SiteModeOverride = {url: 'example.org', mode: 'auto'};
const MANUAL = {enabled: false, mode: AutomationMode.NONE, behavior: 'OnOff' as const};

describe('site mode', () => {
    test('the default mode for new sites comes from the global on/auto/off setting', () => {
        expect(getDefaultSiteMode({enabled: true, automation: MANUAL})).toBe('on');
        expect(getDefaultSiteMode({enabled: false, automation: MANUAL})).toBe('off');
        expect(getDefaultSiteMode({enabled: false, automation: {...MANUAL, enabled: true}})).toBe('auto');
    });

    test('a site without its own choice uses the default, marked as not explicit', () => {
        expect(resolveSiteMode([OTHER_AUTO], 'https://www.youtube.com/watch', 'on')).toEqual({mode: 'on', isExplicit: false});
    });

    test('a site with its own choice uses it', () => {
        expect(resolveSiteMode([OTHER_AUTO, YOUTUBE_OFF], 'https://www.youtube.com/watch', 'on')).toEqual({mode: 'off', isExplicit: true});
    });

    test('choosing a mode stores it only for that site', () => {
        expect(buildSiteModeChange([OTHER_AUTO], 'https://www.youtube.com/watch', 'off', 'on')).toEqual([OTHER_AUTO, YOUTUBE_OFF]);
    });

    test('choosing the default mode removes the site choice, so it follows future defaults', () => {
        expect(buildSiteModeChange([OTHER_AUTO, YOUTUBE_OFF], 'https://www.youtube.com/watch', 'on', 'on')).toEqual([OTHER_AUTO]);
    });
});

describe('default site mode change (Settings)', () => {
    test('"on" and "off" set the manual default and turn automation off', () => {
        const automation = {...MANUAL, enabled: true, mode: AutomationMode.TIME};
        expect(buildDefaultSiteModeChange('on', automation)).toEqual({enabled: true, automation: {...automation, enabled: false}});
        expect(buildDefaultSiteModeChange('off', automation)).toEqual({enabled: false, automation: {...automation, enabled: false}});
    });

    test('"auto" keeps a configured schedule, or follows the system when there is none', () => {
        expect(buildDefaultSiteModeChange('auto', {...MANUAL, mode: AutomationMode.TIME})).toEqual({automation: {...MANUAL, mode: AutomationMode.TIME, enabled: true}});
        expect(buildDefaultSiteModeChange('auto', MANUAL)).toEqual({automation: {...MANUAL, mode: AutomationMode.SYSTEM, enabled: true}});
    });
});

describe('upsertSiteModeEntry (Settings site list)', () => {
    test('adds a new site, trimming spaces', () => {
        expect(upsertSiteModeEntry([OTHER_AUTO], '  news.com ', 'off')).toEqual([OTHER_AUTO, {url: 'news.com', mode: 'off'}]);
    });

    test('changes the mode of a site already in the list, keeping its position', () => {
        expect(upsertSiteModeEntry([YOUTUBE_OFF, OTHER_AUTO], 'www.youtube.com', 'on')).toEqual([{url: 'www.youtube.com', mode: 'on'}, OTHER_AUTO]);
    });

    test('rejects an empty site with a clear error', () => {
        expect(() => upsertSiteModeEntry([], '   ', 'on')).toThrow(/site vazio.*domínio/);
    });
});

