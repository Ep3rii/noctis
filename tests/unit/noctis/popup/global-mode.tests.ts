import {DEFAULT_SETTINGS} from '../../../../src/defaults';
import type {Automation} from '../../../../src/definitions';
import {buildGlobalModeChange, getGlobalMode} from '../../../../src/ui/popup/noctis-panel/model/global-mode';
import {AutomationMode} from '../../../../src/utils/automation';

const MANUAL_AUTOMATION: Automation = {enabled: false, mode: AutomationMode.NONE, behavior: 'OnOff'};

describe('getGlobalMode', () => {
    test('is "auto" whenever automation is enabled, regardless of the manual switch', () => {
        expect(getGlobalMode({enabled: false, automation: {...MANUAL_AUTOMATION, enabled: true, mode: AutomationMode.TIME}})).toBe('auto');
    });

    test('follows the manual switch when automation is off', () => {
        expect(getGlobalMode({enabled: true, automation: MANUAL_AUTOMATION})).toBe('on');
        expect(getGlobalMode({enabled: false, automation: MANUAL_AUTOMATION})).toBe('off');
    });
});

describe('buildGlobalModeChange', () => {
    test('"on" and "off" set the manual switch and turn automation off', () => {
        const automation = {...MANUAL_AUTOMATION, enabled: true, mode: AutomationMode.SYSTEM};
        expect(buildGlobalModeChange('on', automation)).toEqual({enabled: true, automation: {...automation, enabled: false}});
        expect(buildGlobalModeChange('off', automation)).toEqual({enabled: false, automation: {...automation, enabled: false}});
    });

    test('"auto" keeps a schedule already configured in Options', () => {
        const automation = {...MANUAL_AUTOMATION, mode: AutomationMode.TIME};
        expect(buildGlobalModeChange('auto', automation)).toEqual({automation: {...automation, enabled: true}});
    });

    test('"auto" follows the system dark mode when no schedule was configured', () => {
        expect(buildGlobalModeChange('auto', DEFAULT_SETTINGS.automation)).toEqual({
            automation: {...DEFAULT_SETTINGS.automation, enabled: true, mode: AutomationMode.SYSTEM},
        });
    });
});
