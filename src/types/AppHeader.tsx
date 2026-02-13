import { AlertProps } from '@mui/material';

export interface EnvSelectorProps {
  environments: Record<string, any>;
  selectedEnv: string | undefined;
  handleEnvChange: (env: string) => void;
}

export interface LoginToastProps {
  open: boolean;
  message: string;
  severity: AlertProps['severity'];
  onClose: (event: React.SyntheticEvent | Event, reason?: string) => void;
}

export interface NavDrawerProps {
  open: boolean;
  onClose: (event: React.KeyboardEvent | React.MouseEvent) => void;
}
