import {m} from 'malevic';
import {getContext} from 'malevic/dom';

import type {ViewProps} from '../../../definitions';
import type {SiteMode} from '../../../utils/site-mode';
import {upsertSiteModeEntry} from '../../../utils/site-mode';
import {SITE_MODE_LABELS} from '../general/default-site-mode';

const SITE_MODES: readonly SiteMode[] = ['on', 'auto', 'off'];

interface SiteModesListStore {
    errorText?: string;
}

type SelectEvent = Event & {target: HTMLSelectElement};

function SiteModeSelect({mode, onChange}: {mode: SiteMode; onChange: (mode: SiteMode) => void}): Malevic.Child {
    return (
        <select class="settings-field__select site-modes__select" onchange={(event: SelectEvent) => onChange(event.target.value as SiteMode)}>
            {SITE_MODES.map((option) => <option value={option} selected={option === mode}>{SITE_MODE_LABELS[option]}</option>)}
        </select>
    );
}

// Sites com modo próprio (escolhido no painel ou aqui). Os demais seguem o
// modo padrão da seção Geral.
export function SiteModesList(props: ViewProps): Malevic.Child {
    const context = getContext();
    const store: SiteModesListStore = context.store;
    const {siteModes} = props.data.settings;

    function addSite(form: HTMLFormElement): void {
        const siteInput = form.querySelector<HTMLInputElement>('input')!;
        const modeSelect = form.querySelector<HTMLSelectElement>('select')!;
        try {
            props.actions.changeSettings({siteModes: upsertSiteModeEntry(siteModes, siteInput.value, modeSelect.value as SiteMode)});
            siteInput.value = '';
            store.errorText = '';
        } catch (error) {
            store.errorText = (error as Error).message;
        }
        context.refresh();
    }

    return (
        <div class="site-modes">
            {siteModes.length === 0 ? <p class="settings-field__note">Nenhum site com modo próprio ainda.</p> : null}
            {siteModes.map(({url, mode}) => (
                <div class="site-modes__row">
                    <span class="site-modes__url" title={url}>{url}</span>
                    <SiteModeSelect mode={mode} onChange={(nextMode) => props.actions.changeSettings({siteModes: upsertSiteModeEntry(siteModes, url, nextMode)})} />
                    <button class="site-modes__remove" aria-label={`Remover ${url}`} onclick={() => props.actions.changeSettings({siteModes: siteModes.filter((entry) => entry.url !== url)})}>Remover</button>
                </div>
            ))}
            <form class="site-modes__row site-modes__add" onsubmit={(event: Event) => {
                event.preventDefault();
                addSite(event.target as HTMLFormElement);
            }}>
                <input class="site-modes__input" type="text" placeholder="exemplo.com" aria-label="Site" />
                <SiteModeSelect mode="off" onChange={() => undefined} />
                <button class="site-modes__add-button" type="submit">Adicionar</button>
            </form>
            {store.errorText ? <p class="site-modes__error">{store.errorText}</p> : null}
        </div>
    );
}
