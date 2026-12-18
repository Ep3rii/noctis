import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';

import {ClearSiteList} from './clear-site-list';
import {SiteModesList} from './site-modes-list';

export function SiteListTab(props: ViewProps): Malevic.Child {
    return <div class="settings-tab site-list-tab">
        <SiteModesList {...props} />
        <ClearSiteList {...props} />
    </div>;
}
