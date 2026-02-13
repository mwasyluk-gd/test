import { Button, Stack, useTheme } from '@mui/material';
import { ValidValue } from './FieldsForm';

export type Action = {
  name: string;
  url: string;
};

export type ActionButtonsProps = {
  actions: Action[];
  onSubmit: (
    formData: Record<string, string | number | boolean | ValidValue | null> | null,
    actionUrl?: string,
  ) => void;
  formData: Record<string, string | number | boolean | ValidValue | null> | null;
  submitted: boolean;
  disabled: boolean;
};

export const ActionButtons = ({
  actions,
  onSubmit,
  formData,
  submitted,
  disabled,
}: ActionButtonsProps) => {
  const theme = useTheme();

  if (!actions || actions.length === 0) {
    return null;
  }

  const sortedActions = [...actions].sort((a, b) => {
    const aHasUrl = !!a.url;
    const bHasUrl = !!b.url;
    if (aHasUrl === bHasUrl) return 0;
    return aHasUrl ? 1 : -1;
  });

  return (
    <Stack direction="row" gap={2} sx={{ mt: 2, mb: 2, justifyContent: 'flex-end' }}>
      {sortedActions.map((action, index) => {
        return (
          <Button
            key={index}
            variant={'contained'}
            color={action.url ? 'info' : 'warning'}
            loading={submitted}
            disabled={disabled}
            onClick={() => onSubmit(formData, action.url)}
            sx={{
              px: 4,
              py: 2,
              color: theme.palette.common.white,
              backgroundColor: theme.palette.secondary.main,
            }}
          >
            {action.name}
          </Button>
        );
      })}
    </Stack>
  );
};
