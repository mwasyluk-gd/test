export interface CurrentEnvTabProps {
  selectedEnv: string;
  setSelectedEnv: (env: string) => void;
  environments: Record<string, any>;
  setEnvironments: (envs: Record<string, any>) => void;
  visibleEnvKeys: string[];
  handleScroll: (event: React.SyntheticEvent) => void;
}

export interface ConfigureEnvsTabProps {
  environments: Record<string, any>;
  setEnvironments: (envs: Record<string, any>) => void;
  selectedEnv: string;
  allEnvKeys: string[];
  visibleEnvKeys: string[];
  handleScroll: (event: React.SyntheticEvent) => void;
  onViewJsonClick: (envKey: string) => void;
  onClearAllClick: () => void;
  onReplaceConfirmClick: () => void;
  pendingJson: string | null;
  setPendingJson: (json: string | null) => void;
  droppedFileName: string | null;
  setDroppedFileName: (name: string | null) => void;
  handleImport: (mode: 'add' | 'replace') => void;
  onDeleteEnvClick: (envKey: string) => void;
  onRenameEnvClick: (envKey: string) => void;
}

export interface JsonViewDialogProps {
  open: boolean;
  onClose: () => void;
  envKey: string | null;
  environments: Record<string, any>;
}

export interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}
