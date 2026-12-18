import {migrateSiteListsToSiteModes} from '../../../../src/utils/site-modes-migration';

describe('migrateSiteListsToSiteModes', () => {
    test('nothing to migrate returns null', () => {
        expect(migrateSiteListsToSiteModes({enabledByDefault: true, enabledFor: [], disabledFor: [], siteModes: [], enabled: true})).toBeNull();
    });

    test('old exceptions become site modes and the old lists are emptied', () => {
        expect(migrateSiteListsToSiteModes({enabledByDefault: true, enabledFor: ['youtube.com'], disabledFor: ['bank.com'], siteModes: [], enabled: true})).toEqual({
            siteModes: [{url: 'youtube.com', mode: 'on'}, {url: 'bank.com', mode: 'off'}],
            enabledFor: [],
            disabledFor: [],
            enabledByDefault: true,
        });
    });

    test('"only listed sites" becomes default off with the listed sites on', () => {
        expect(migrateSiteListsToSiteModes({enabledByDefault: false, enabledFor: ['docs.com'], disabledFor: [], siteModes: [], enabled: true})).toEqual({
            siteModes: [{url: 'docs.com', mode: 'on'}],
            enabledFor: [],
            disabledFor: [],
            enabledByDefault: true,
            enabled: false,
        });
    });

    test('existing site modes win over migrated entries for the same site', () => {
        expect(migrateSiteListsToSiteModes({enabledByDefault: true, enabledFor: [], disabledFor: ['a.com'], siteModes: [{url: 'a.com', mode: 'auto'}], enabled: true})).toEqual({
            siteModes: [{url: 'a.com', mode: 'auto'}],
            enabledFor: [],
            disabledFor: [],
            enabledByDefault: true,
        });
    });
});
