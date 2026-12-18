// Domínios públicos conhecidos que resolvem para 127.0.0.1 ou para IPs
// escolhidos por quem monta o nome; tratados como rede local.
const LOCAL_HOST_ALIASES: readonly string[] = [
    '127-0-0-1.org.uk',
    '42foo.com',
    'domaincontrol.com',
    'fbi.com',
    'fuf.me',
    'lacolhost.com',
    'local.sisteminha.com',
    'localfabriek.nl',
    'localhost',
    'localhst.co.uk',
    'localmachine.info',
    'localmachine.name',
    'localtest.me',
    'lvh.me',
    'mouse-potato.com',
    'nip.io',
    'sslip.io',
    'vcap.me',
    'xip.io',
    'yoogle.com',
];

const LOCAL_HOST_SUFFIXES: readonly string[] = [
    '.corp',
    '.direct',
    '.home',
    '.internal',
    '.intranet',
    '.lan',
    '.local',
    '.localdomain',
    '.test',
    '.zz',
    ...LOCAL_HOST_ALIASES.map((alias) => `.${alias}`),
];

function isIPAddressHost(hostname: string): boolean {
    if (hostname.startsWith('[')) {
        return true;
    }
    const hostLabels = hostname.split('.');
    const lastHostLabel = hostLabels[hostLabels.length - 1];
    return /^(0x[0-9a-f]+|\d+)$/i.test(lastHostLabel);
}

// Regra sem estado usada no content script e no background antes de baixar um
// recurso de outra origem. Exigir https sem porta explícita faz o certificado
// TLS barrar a maioria dos nomes públicos que apontam para IPs internos.
export function isUrlOutsidePublicInternet(url: URL): boolean {
    if (url.protocol !== 'https:' || url.port !== '') {
        return true;
    }
    const hostname = url.hostname.endsWith('.') ? url.hostname.slice(0, -1) : url.hostname;
    return LOCAL_HOST_ALIASES.includes(hostname) ||
        LOCAL_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix)) ||
        isIPAddressHost(hostname);
}
