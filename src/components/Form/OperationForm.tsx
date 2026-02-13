import { useMemo, useState } from 'react';
import { Typography, Button } from '@mui/material';
import { continueOperation } from '../../apis/operation-api';
import {
  FieldOutput,
  RemittanceOperationReponse,
  TransactionBlock,
  ValidValue,
} from '../../apis/responses/operation-response';
import { GenericFormPanel } from './GenericFormPanel';
import { ActionButtons } from './ActionButtons';
import { useFormData } from '../../hooks/useFormData';
import { useFormState } from '../../hooks/useFormState';
import { ConfirmDialog } from '../ui/ConfirmationDialog';

export type OperationFormProps = {
  transaction: TransactionBlock | null;
  name: string;
  providerId: string;
  operationId: string;
  actions: { name: string; url: string }[];
  fields: FieldOutput[];
  onResponse: (response: RemittanceOperationReponse) => void;
  loading?: boolean;
  error?: unknown;
  onBackToProviders?: () => void;
};

const OperationForm = ({
  transaction,
  name,
  providerId,
  operationId,
  fields,
  actions,
  onResponse,
  loading,
  error,
  onBackToProviders,
}: Readonly<OperationFormProps>) => {
  const currentStep = transaction?.actualStepCount ?? 0;
  const storageKey = `operationForm:${providerId}:${operationId}:step:${currentStep}`;
  const formDataHooks = useFormData(fields, storageKey);
  const { initialData, resetFields, saveEditableToStorage } = formDataHooks;
  const [confirmResetDialogOpen, setConfirmResetDialogOpen] = useState(false);
  const {
    response: panelResponse,
    submitted,
    handleSuccess,
    handleError,
    startSubmission,
    cancelSubmission,
    setPanelState,
  } = useFormState();

  const handleResetFormValuesOpen = () => {
    setConfirmResetDialogOpen(true);
  };

  const handleResetFormValuesConfirm = () => {
    setConfirmResetDialogOpen(false);
    handleResetFields();
  };

  const handleSubmit = (
    formData: Record<string, string | number | boolean | ValidValue | null> | null,
    actionUrl?: string,
  ) => {
    if (!formData) return;
    startSubmission();
    // Save editable (non-readOnly) values before submitting so they persist across steps.
    saveEditableToStorage(formData, { immediate: true });

    const request = {
      FieldInputs: Object.keys(formData).map((key) => {
        const [parentProperty, property] = key.split('.');
        const field = fields.find(
          (f) => f.propertyName === key.split('.')[1] && f.parentPropertyName === key.split('.')[0],
        );
        const fieldValue =
          formData[key] != null
            ? typeof formData[key] === 'object'
              ? ([formData[key]] as ValidValue[])
              : field?.dataType === 'Decimal'
                ? parseFloat(formData[key] as string)
                : field?.dataType === 'Int32'
                  ? parseInt(formData[key] as string)
                  : formData[key]
            : null;

        return {
          parentPropertyName: parentProperty,
          propertyName: property,
          value: fieldValue,
        };
      }),
      transaction: transaction ?? ({} as TransactionBlock),
    };

    if (!actionUrl) {
      if (onBackToProviders) {
        onBackToProviders();
      }
      cancelSubmission();
      return;
    }

    continueOperation(request, actionUrl)
      .then((result) => {
        handleSuccess(result);
        if (result && result.success && onResponse) onResponse(result);
      })
      .catch((err) => {
        handleError(err);
      });
  };

  const handleResetFields = () => {
    resetFields();
    setPanelState(null);
  };

  const ActionButtonsComponent = ({
    formData,
    disabled,
    submitted,
    onValidate,
  }: {
    formData: Record<string, string | number | boolean | ValidValue | null> | null;
    disabled: boolean;
    submitted: boolean;
    onValidate?: () => boolean;
  }) => {
    return (
      <ActionButtons
        actions={actions}
        onSubmit={(formData, actionUrl) => {
          if (!onValidate || onValidate()) {
            handleSubmit(formData, actionUrl);
          }
        }}
        formData={formData}
        submitted={submitted}
        disabled={disabled}
      />
    );
  };

  const tituloTab = useMemo(
    () =>
      name
        ? transaction?.actualStepCount && transaction?.totalStepsCount
          ? `Operación - ${name} [${transaction?.actualStepCount} de ${transaction?.totalStepsCount} pasos]`
          : `Operación - ${name}`
        : 'Operación',
    [name, transaction],
  );

  return (
    <>
      {loading ? <Typography>Cargando...</Typography> : undefined}
      {error ? <Typography color="error">{String(error)}</Typography> : undefined}
      <GenericFormPanel
        title={tituloTab}
        actions={actions}
        fields={fields}
        initialData={initialData}
        onSubmit={handleSubmit}
        response={panelResponse}
        submitted={submitted}
        submitButtonText="Enviar"
        extraHeader={
          fields.length > 0 && transaction?.actualStepCount !== transaction?.totalStepsCount ? (
            <>
              <Button
                variant="outlined"
                color="warning"
                sx={{ width: '100%', maxWidth: 320 }}
                onClick={handleResetFormValuesOpen}
                disabled={!fields.length}
              >
                Reiniciar valores del formulario
              </Button>
            </>
          ) : null
        }
        ActionButtons={ActionButtonsComponent}
      />
      <ConfirmDialog
        open={confirmResetDialogOpen}
        onClose={() => setConfirmResetDialogOpen(false)}
        onConfirm={handleResetFormValuesConfirm}
        title="Confirmar Reinicio de Valores de Formulario"
        message="¿Estás seguro que deseas reiniciar TODOS los campos del formulario?"
        confirmText="Reiniciar Todo"
        confirmColor="error"
      />
    </>
  );
};

export { OperationForm };
