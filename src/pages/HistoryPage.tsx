import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Grid from '@mui/material/Grid';
import { OperationDetails } from '../components/OperationDetails';
import HistoryTable from '../components/History/HistoryTable';
import { useSavedOperations } from '../hooks/useSavedOperation';
import HistorySidebar from '../components/History/HistorySidebar';

function HistoryPage() {
  const [operationId, setOperationId] = useState('');
  const [submittedId, setSubmittedId] = useState('');
  const [tabIndex, setTabIndex] = useState(0);

  const { savedOps, saveOperation, removeOperation, isSaved } = useSavedOperations();

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabIndex(newValue);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedId(operationId.trim());
  };

  const handleSelectSaved = (id: string) => {
    setOperationId(id);
    setSubmittedId(id);
  };

  return (
    <Box sx={{ padding: 4 }}>
      <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          fullWidth
          label="ID de Operación"
          value={operationId}
          onChange={(e) => {
            setOperationId(e.target.value);
            if (submittedId) setSubmittedId('');
          }}
          size="medium"
          variant="outlined"
        />
        <Button type="submit" variant="contained" color="primary" sx={{ minWidth: 120 }}>
          Buscar
        </Button>
      </Box>

      <Tabs value={tabIndex} onChange={handleTabChange} aria-label="history tabs" sx={{ mb: 2 }}>
        <Tab label="Tracking" />
        <Tab label="Historial" />
      </Tabs>

      <Grid sx={{ display: 'flex', gap: 3, maxHeight: '68dvh' }}>
        {tabIndex === 1 && (
          <Grid>
            <HistorySidebar
              savedOps={savedOps}
              onSelect={handleSelectSaved}
              onDelete={removeOperation}
              selectedId={submittedId}
            />
          </Grid>
        )}

        <Grid flex={1}>
          {submittedId && (
            <>
              <Box hidden={tabIndex !== 0} sx={{ width: '100%' }}>
                {tabIndex === 0 && <OperationDetails operationId={submittedId} />}
              </Box>

              <Box hidden={tabIndex !== 1}>
                {tabIndex === 1 && (
                  <HistoryTable
                    operationId={submittedId}
                    onSave={() => saveOperation(submittedId)}
                    isSaved={isSaved(submittedId)}
                  />
                )}
              </Box>
            </>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}

export default HistoryPage;
