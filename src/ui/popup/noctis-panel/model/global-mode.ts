import type {Automation, UserSettings} from '../../../../definitions';
import {AutomationMode} from '../../../../utils/automation';

export type GlobalMode = 'on' | 'auto' | 'off';

export const GLOBAL_MODES: readonly GlobalMode[] = ['on', 'auto', 'off'];

export function getGlobalMode(settings: Pick<UserSettings, 'enabled' | 'automation'>): GlobalMode {
    if (settings.automation.enabled) {
        return 'auto';
    }
    return settings.enabled ? 'on' : 'off';
}

// "Automático" sem agenda configurada em Opções segue o modo escuro do sistema,
// que funciona sem pedir horário nem localização.
export function buildGlobalModeChange(mode: GlobalMode, automation: Automation): Partial<UserSettings> {
    if (mode === 'auto') {
        const automationMode = automation.mode === AutomationMode.NONE ? AutomationMode.SYSTEM : automation.mode;
        return {automation: {...automation, enabled: true, mode: automationMode}};
    }
    return {enabled: mode === 'on', automation: {...automation, enabled: false}};
}
