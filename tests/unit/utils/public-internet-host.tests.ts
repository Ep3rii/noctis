import {isUrlOutsidePublicInternet} from '../../../src/utils/public-internet-host';

describe('isUrlOutsidePublicInternet', () => {
    test('accepts a public https host on the default port', () => {
        expect(isUrlOutsidePublicInternet(new URL('https://cdn.example.com/style.css'))).toBe(false);
    });

    test('accepts a public host written with a trailing dot', () => {
        expect(isUrlOutsidePublicInternet(new URL('https://cdn.example.com./style.css'))).toBe(false);
    });

    test.each([
        ['plain http', 'http://cdn.example.com/style.css'],
        ['explicit port', 'https://cdn.example.com:8443/style.css'],
        ['IPv4 address', 'https://192.168.0.10/style.css'],
        ['hex IPv4 address', 'https://0x7f000001/style.css'],
        ['IPv6 address', 'https://[::1]/style.css'],
        ['localhost', 'https://localhost/style.css'],
        ['local alias', 'https://lvh.me/style.css'],
        ['subdomain of a local alias', 'https://app.nip.io/style.css'],
        ['.local suffix', 'https://printer.local/style.css'],
        ['.internal suffix', 'https://wiki.internal/style.css'],
        ['data URL', 'data:text/css,body{}'],
    ])('rejects %s', (_caseName: string, urlText: string) => {
        expect(isUrlOutsidePublicInternet(new URL(urlText))).toBe(true);
    });
});
