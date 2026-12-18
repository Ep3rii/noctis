import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {getCurrentThemePreset} from '../../current-theme-preset';

import AdjustmentSlider from './adjustment-slider';
import type {SiteState} from './model/site-state';
import {buildSiteOnlyThemeToggle, hasSiteOnlyTheme} from './model/site-only-theme';
import type {ThemeAdjustmentKind} from './model/theme-adjustment';
import SiteOnlyToggle from './site-only-toggle';
import ThemeModeSwitch from './theme-mode-switch';

const ADJUSTMENT_KINDS: readonly ThemeAdjustmentKind[] = ['brightness', 'contrast', 'sepia', 'grayscale'];

interface ThemeAdjustmentsProps extends ViewProps {
    siteState: SiteState;
}

// getCurrentThemePreset decide se o ajuste vale para o tema global, para o
// tema "só para este site" ou para um preset que casa com a aba.
export default function ThemeAdjustments({data, actions, siteState}: ThemeAdjustmentsProps): Malevic.Child {
    const {theme, change} = getCurrentThemePreset({data, actions});
    const isSiteOnly = hasSiteOnlyTheme(data.settings.customThemes, data.activeTab.url);
    return (
        <section class="theme-adjustments">
            <ThemeModeSwitch mode={theme.mode} onChange={(mode) => change({mode})} />
            {ADJUSTMENT_KINDS.map((kind) => (
                <AdjustmentSlider kind={kind} value={theme[kind]} onChange={(value) => change({[kind]: value})} />
            ))}
            <SiteOnlyToggle
                isSiteOnly={isSiteOnly}
                isDisabled={siteState.status === 'protected' || siteState.status === 'local-files-forbidden'}
                onToggle={() => actions.changeSettings(buildSiteOnlyThemeToggle(data.settings, data.activeTab.url))}
            />
        </section>
    );
}
