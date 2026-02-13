import React from 'react';
import { Typography, Stack, useTheme } from '@mui/material';
import { FieldsForm, ValidValue } from './FieldsForm';
import { ResponseCard } from '../ResponseCard';
import { ActionsList } from './ActionsList';
import { FieldOutput } from '../../apis/responses/operation-response';
import { Box, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

export interface GenericFormPanelProps {
  title: string;
  actions: { name: string; url: string }[];
  fields: FieldOutput[];
  initialData: Record<string, string | number | boolean | ValidValue | null> | null;
  onSubmit: (
    formData: Record<string, string | number | boolean | ValidValue | null>,
    actionUrl?: string,
  ) => void;
  response: unknown;
  submitted: boolean;
  submitButtonText: string;
  disabled?: boolean;
  extraHeader?: React.ReactNode;
  ActionButtons?: React.ComponentType<{
    formData: Record<string, string | number | boolean | ValidValue | null> | null;
    disabled: boolean;
    submitted: boolean;
    onValidate?: () => boolean;
  }>;
}

export function GenericFormPanel({
  title,
  actions,
  fields,
  initialData,
  onSubmit,
  response,
  submitted,
  submitButtonText,
  disabled = false,
  extraHeader,
  ActionButtons,
}: GenericFormPanelProps) {
  const theme = useTheme();
  return (
    <Stack gap={3}>
      <Box display={'flex'} justifyContent={'space-between'}>
        <Typography
          variant="subtitle1"
          fontWeight={700}
          color="primary"
          sx={{ textAlign: 'left', width: '100%' }}
        >
          {title}
        </Typography>
        {extraHeader}
      </Box>
      <FieldsForm
        fields={fields}
        initialData={initialData}
        onSubmit={onSubmit}
        submitButtonText={submitButtonText}
        loading={submitted}
        disabled={disabled}
        ActionButtons={ActionButtons}
      />
      {response ? (
        <>
          <Accordion
            sx={{
              borderRadius: '12px',
              '&:before': { display: 'none' },
              elevation: 1,
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: theme.palette.text.primary }} />}
            >
              <Typography fontWeight={'bold'} variant="h6">
                Respuesta
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <ResponseCard title={`Respuesta de la ${title.toLowerCase()}`} response={response} />
            </AccordionDetails>
          </Accordion>
        </>
      ) : null}
      <ActionsList actions={actions} />
    </Stack>
  );
}
