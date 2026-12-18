import type {UserSettings} from '../definitions';

// Configurações que valem por site: uma mudança nelas só precisa atualizar
// as abas dos sites alterados.
const SITE_SCOPED_KEYS: ReadonlyArray<keyof UserSettings> = ['siteModes', 'customThemes', 'siteEngines'];

interface SiteScopedEntry {
    url: string | string[];
}

function collectChangedPatterns(prevEntries: readonly SiteScopedEntry[], nextEntries: readonly SiteScopedEntry[]): string[] {
    const serialize = (entries: readonly SiteScopedEntry[]) => new Map(entries.map((entry) => [JSON.stringify(entry.url), JSON.stringify(entry)]));
    const prevByUrl = serialize(prevEntries);
    const nextByUrl = serialize(nextEntries);
    const changedUrlKeys = [...new Set([...prevByUrl.keys(), ...nextByUrl.keys()])]
        .filter((urlKey) => prevByUrl.get(urlKey) !== nextByUrl.get(urlKey));
    return changedUrlKeys.flatMap((urlKey) => [].concat(JSON.parse(urlKey)));
}

// Padrões de URL dos sites afetados por uma mudança, ou null se a mudança
// afeta todos os sites (qualquer configuração global).
export function collectChangedSitePatterns(prevSettings: UserSettings, change: Partial<UserSettings>): string[] | null {
    const changedKeys = Object.keys(change) as Array<keyof UserSettings>;
    if (changedKeys.some((key) => !SITE_SCOPED_KEYS.includes(key))) {
        return null;
    }
    return changedKeys.flatMap((key) => collectChangedPatterns(
        prevSettings[key] as unknown as SiteScopedEntry[],
        change[key] as unknown as SiteScopedEntry[],
    ));
}
