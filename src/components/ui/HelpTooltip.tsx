import { Tooltip, TooltipProps } from '@mui/material';
import { useAppStore } from '../../store';

export type HelpTooltipProps = Omit<TooltipProps, 'open'>;

export function HelpTooltip(props: HelpTooltipProps) {
  const { children, title, ...rest } = props;

  const helpModeActive = useAppStore((s) => s.helpModeActive);
  if (!title) {
    return <>{children}</>;
  }
  return (
    <Tooltip open={helpModeActive} title={title} arrow placement="top" {...rest}>
      <span>{children}</span>
    </Tooltip>
  );
}
