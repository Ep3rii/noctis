import {m} from 'malevic';
import {getContext} from 'malevic/dom';

import type {UserSettings, ViewProps} from '../../../definitions';
import {validateSettings} from '../../../utils/validation';
import {Button, ControlGroup, MessageBox} from '../../controls';
import {openFile} from '../../utils';

export function ImportSettings(props: ViewProps): Malevic.Child {
    const context = getContext();

    function showDialog(caption: string) {
        context.store.caption = caption;
        context.store.isDialogVisible = true;
        context.refresh();
    }

    function hideDialog() {
        context.store.isDialogVisible = false;
        context.refresh();
    }

    const dialog = context && context.store.isDialogVisible ? (
        <MessageBox
            caption={context.store.caption}
            onOK={hideDialog}
            onCancel={hideDialog}
            hideCancel={true}
        />
    ) : null;

    function showWarningDialog() {
        context.store.isWarningDialogVisible = true;
        context.refresh();
    }

    function hideWarningDialog() {
        context.store.isWarningDialogVisible = false;
        context.refresh();
    }

    const warningDialog = context.store.isWarningDialogVisible ? (
        <MessageBox
            caption="Atenção: as configurações atuais serão substituídas. Clique em OK para continuar."
            onOK={importSettings}
            onCancel={hideWarningDialog}
        />
    ) : null;

    function importSettings() {
        openFile({extensions: ['json']}, (result: string) => {
            try {
                const content: UserSettings = JSON.parse(result);
                const {settings, errors} = validateSettings(content);
                const count = errors.length;
                if (count) {
                    console.error('Could not validate imported settings', errors, result, content);
                    showDialog(`O arquivo tem configurações inválidas: ${count > 1 ? `${count} erros, entre eles ${errors[0]}` : errors[0]}`);
                    return;
                }
                props.actions.changeSettings(settings);
                showDialog('Configurações importadas');
            } catch (err) {
                console.error(err);
                showDialog('Não foi possível ler o arquivo (esperado um JSON de configurações exportado)');
            }
        });
    }

    return (
        <ControlGroup>
            <ControlGroup.Control>
                <Button
                    onclick={showWarningDialog}
                    class="advanced__import-settings-button"
                >
                    Importar configurações
                    {dialog}
                    {warningDialog}
                </Button>
            </ControlGroup.Control>
            <ControlGroup.Description>
                Carrega as configurações de um arquivo JSON
            </ControlGroup.Description>
        </ControlGroup>
    );
}
