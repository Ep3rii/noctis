import {m} from 'malevic';

import type {ExtensionData} from '../../../definitions';
import {getLocalMessage} from '../../../utils/locales';
import {openExtensionPage} from '../../utils';

import ExportSiteCSSButton from './export-site-css';
import type {SiteState} from './model/site-state';
import {canExportSiteCSS} from './model/site-status';

interface PanelFooterProps {
    data: ExtensionData;
    siteState: SiteState;
    themeEngine: string;
}

export default function PanelFooter({data, siteState, themeEngine}: PanelFooterProps): Malevic.Child {
    const versionName = chrome.runtime.getManifest().version_name ?? chrome.runtime.getManifest().version;
    return (
        <footer class="panel-footer">
            <button class="panel-footer__action panel-footer__action--primary" onclick={() => openExtensionPage('options')}>
                {getLocalMessage('all_settings')}
            </button>
            {canExportSiteCSS(siteState, themeEngine) ? <ExportSiteCSSButton activeTab={data.activeTab} /> : null}
            <span class="panel-footer__version">{getLocalMessage('version')} {versionName}</span>
        </footer>
    );
}
