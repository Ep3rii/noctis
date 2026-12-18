import {m} from 'malevic';

import type {Theme} from '../../../definitions';

import {FontPicker, ImmediateModify, StyleSystemControls, TextLegibility, TextStroke, UseFont} from './controls';

interface AppearanceFontGroupProps {
    theme: Theme;
    fonts: string[];
    change: (config: Partial<Theme>) => void;
}

export default function AppearanceFontGroup({theme, fonts, change}: AppearanceFontGroupProps): Malevic.Child {
    return (
        <Array>
            <UseFont value={theme.useFont} onChange={(useFont) => change({useFont})} />
            <FontPicker theme={theme} fonts={fonts} onChange={(fontFamily) => change({fontFamily})} />
            <TextStroke value={theme.textStroke} onChange={(textStroke) => change({textStroke})} />
            <TextLegibility theme={theme} onChange={change} />
            <StyleSystemControls value={theme.styleSystemControls} onChange={(styleSystemControls) => change({styleSystemControls})} />
            <ImmediateModify value={theme.immediateModify} onChange={(immediateModify) => change({immediateModify})} />
        </Array>
    );
}
