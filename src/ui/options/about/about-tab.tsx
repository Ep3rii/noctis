import {m} from 'malevic';

import {AppVersion} from './version';

// Noctis é uso local: a aba Sobre mostra só a versão, sem links externos
// (política, termos, ajuda e doação apontavam para o site do projeto original).
export function AboutTab(): Malevic.Child {
    return <div class="settings-tab about-tab">
        <AppVersion />
    </div>;
}
