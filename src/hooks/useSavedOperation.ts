import { useState, useEffect } from 'react';

export interface SavedOperation {
  id: string;
  date: string;
  note?: string;
}

export const useSavedOperations = () => {
  const [savedOps, setSavedOps] = useState<SavedOperation[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('saved_operations');
    if (stored) {
      try {
        setSavedOps(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse saved operations', e);
      }
    }
  }, []);

  const saveOperation = (id: string) => {
    if (savedOps.some((op) => op.id === id)) return;

    const newOp: SavedOperation = {
      id,
      date: new Date().toISOString(),
    };

    const updated = [newOp, ...savedOps];
    setSavedOps(updated);
    localStorage.setItem('saved_operations', JSON.stringify(updated));
  };

  const removeOperation = (id: string) => {
    const updated = savedOps.filter((op) => op.id !== id);
    setSavedOps(updated);
    localStorage.setItem('saved_operations', JSON.stringify(updated));
  };

  const isSaved = (id: string) => savedOps.some((op) => op.id === id);

  return { savedOps, saveOperation, removeOperation, isSaved };
};
