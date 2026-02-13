import { useState, useCallback } from 'react';

export function useNavDrawer() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = useCallback(
    (open: boolean) => (event: React.KeyboardEvent | React.MouseEvent) => {
      if (
        event.type === 'keydown' &&
        ((event as React.KeyboardEvent).key === 'Tab' ||
          (event as React.KeyboardEvent).key === 'Shift')
      ) {
        return;
      }
      setDrawerOpen(open);
    },
    [],
  );

  return { drawerOpen, toggleDrawer };
}
