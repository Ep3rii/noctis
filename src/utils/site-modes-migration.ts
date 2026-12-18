import type {UserSettings} from '../definitions';

import type {SiteModeOverride} from './site-mode';

type MigrationInput = Pick<UserSettings, 'enabledByDefault' | 'enabledFor' | 'disabledFor' | 'siteModes' | 'enabled'>;

// Converte as listas herdadas (enabledFor, disabledFor, enabledByDefault) em
// modos por site. Usada ao carregar as configurações e ao importar arquivos
// antigos. Devolve null quando não há nada a migrar.
export function migrateSiteListsToSiteModes(settings: MigrationInput): Partial<UserSettings> | null {
    const hasLegacyLists = settings.enabledFor.length > 0 || settings.disabledFor.length > 0 || !settings.enabledByDefault;
    if (!hasLegacyLists) {
        return null;
    }
    const migrated: SiteModeOverride[] = [
        ...settings.enabledFor.map((url): SiteModeOverride => ({url, mode: 'on'})),
        ...(settings.enabledByDefault ? settings.disabledFor.map((url): SiteModeOverride => ({url, mode: 'off'})) : []),
    ];
    const existingUrls = new Set(settings.siteModes.map(({url}) => url));
    const siteModes = [...settings.siteModes, ...migrated.filter(({url}) => !existingUrls.has(url))];
    const changes: Partial<UserSettings> = {siteModes, enabledFor: [], disabledFor: [], enabledByDefault: true};
    // "Só os sites da lista" vira padrão Desligado com os sites da lista Ligados.
    if (!settings.enabledByDefault) {
        changes.enabled = false;
    }
    return changes;
}
