import {m} from 'malevic';

interface SettingsSectionProps {
    sectionId: string;
    title: string;
    summary: string;
}

// Uma seção da página única de Configurações; o id é o destino do índice lateral.
export default function SettingsSection({sectionId, title, summary}: SettingsSectionProps, ...children: Malevic.Child[]): Malevic.Child {
    return (
        <section class="settings-section" id={sectionId} aria-labelledby={`${sectionId}-title`}>
            <h2 class="settings-section__title" id={`${sectionId}-title`}>{title}</h2>
            <p class="settings-section__summary">{summary}</p>
            <div class="settings-section__body">{children}</div>
        </section>
    );
}
