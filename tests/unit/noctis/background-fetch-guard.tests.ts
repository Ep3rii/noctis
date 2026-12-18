import {findBackgroundFetchRejectionReason} from '../../../src/background/utils/background-fetch-guard';

describe('findBackgroundFetchRejectionReason', () => {
    test('allows a same-origin request even on a local network host', () => {
        expect(findBackgroundFetchRejectionReason('http://192.168.0.10/app.css', 'http://192.168.0.10')).toBeNull();
    });

    test('allows a cross-origin request to a public https host', () => {
        expect(findBackgroundFetchRejectionReason('https://cdn.example.com/app.css', 'https://news.example.org')).toBeNull();
    });

    test('rejects a cross-origin request to a local network host, naming both origins', () => {
        expect(findBackgroundFetchRejectionReason('https://192.168.0.10/app.css', 'https://news.example.org'))
            .toMatch(/https:\/\/192\.168\.0\.10.*https:\/\/news\.example\.org.*internet pública/);
    });

    test('rejects a local network request when Chrome did not report the sender origin', () => {
        expect(findBackgroundFetchRejectionReason('http://localhost/app.css', undefined)).toMatch(/origem desconhecida/);
    });

    test('rejects a malformed URL showing the received value', () => {
        expect(findBackgroundFetchRejectionReason('not a url', 'https://news.example.org')).toMatch(/URL inválida.*"not a url"/);
    });
});
