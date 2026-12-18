import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {isFirefox} from '../../../utils/platform';

import {ChangeBrowserTheme} from './change-browser-theme';
import {DetectDarkTheme} from './detect-dark-theme';
import {DefaultSiteMode} from './default-site-mode';
import {EnableForPDF} from './enabled-for-pdf';

export function GeneralTab(props: ViewProps): Malevic.Child {
    return <div class="settings-tab">
        <DefaultSiteMode {...props} />
        <DetectDarkTheme {...props} />
        {isFirefox ? null : <EnableForPDF {...props} />}
        {isFirefox ? <ChangeBrowserTheme {...props} /> : null}
    </div>;
}
