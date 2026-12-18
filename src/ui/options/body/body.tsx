import {m} from 'malevic';

import type {ViewProps} from '../../../definitions';
import {Overlay} from '../../controls';
import {AboutTab} from '../about/about-tab';
import {AdvancedTab} from '../advanced/advanced-tab';
import {AppearanceTab} from '../appearance/appearance-tab';
import {AutomationTab} from '../automation/automation-tab';
import {GeneralTab} from '../general/general-tab';
import {HotkeysTab} from '../hotkeys/hotkeys-tab';
import {SiteListTab} from '../site-list/site-list-tab';

import SettingsSection from './settings-section';

interface SettingsSectionEntry {
    sectionId: string;
    title: string;
    summary: string;
    render: (props: ViewProps) => Malevic.Child;
}

// Ordem = ordem de uso: primeiro o que vale para todos os sites, depois o
// visual, as exceções por site e, por fim, o que raramente se muda.
const SETTINGS_SECTIONS: readonly SettingsSectionEntry[] = [
    {sectionId: 'geral', title: 'Geral', summary: 'Modo padrão para sites e como tratar sites que já são escuros.', render: (props) => <GeneralTab {...props} />},
    {sectionId: 'aparencia', title: 'Aparência', summary: 'Modo de geração, imagens, cores e fonte do tema global.', render: (props) => <AppearanceTab {...props} />},
    {sectionId: 'sites', title: 'Sites', summary: 'Sites com modo próprio (Ligado, Automático ou Desligado). Os demais seguem o modo padrão.', render: (props) => <SiteListTab {...props} />},
    {sectionId: 'automacao', title: 'Automação', summary: 'Ligar e desligar sozinho por horário, localização ou modo do sistema.', render: (props) => <AutomationTab {...props} />},
    {sectionId: 'atalhos', title: 'Atalhos', summary: 'Teclas para ligar o Noctis ou o site atual.', render: (props) => <HotkeysTab {...props} />},
    {sectionId: 'avancado', title: 'Avançado', summary: 'Sincronização, backup das configurações e ferramentas.', render: (props) => <AdvancedTab {...props} />},
    {sectionId: 'sobre', title: 'Sobre', summary: 'Versão instalada.', render: () => <AboutTab />},
];

export default function Body(props: ViewProps): Malevic.Child {
    return (
        <body class="settings-page">
            <nav class="settings-nav" aria-label="Seções das configurações">
                <img class="settings-nav__wordmark" src="../assets/images/noctis-wordmark.svg" alt="Noctis" />
                <span class="settings-nav__heading">Configurações</span>
                {SETTINGS_SECTIONS.map(({sectionId, title}) => (
                    <a class="settings-nav__link" href={`#${sectionId}`}>{title}</a>
                ))}
            </nav>
            <main class="settings-content">
                {SETTINGS_SECTIONS.map(({sectionId, title, summary, render}) => (
                    <SettingsSection sectionId={sectionId} title={title} summary={summary}>
                        {render(props)}
                    </SettingsSection>
                ))}
            </main>
            <Overlay />
        </body>
    );
}
