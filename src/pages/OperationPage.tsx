import { useState, useEffect } from 'react';
import { Stepper, Step, StepLabel, Box, Typography, IconButton, StepButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import Fab from '@mui/material/Fab';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import Fade from '@mui/material/Fade';
import useScrollTrigger from '@mui/material/useScrollTrigger';
import type {
  RemittanceOperations,
  RemittanceProvidersOperations,
} from '../apis/responses/operation-response';
import { ProviderSelect } from '../components/OperationSteps/ProviderSelect';
import { OperationSelect } from '../components/OperationSteps/OperationSelect';
import { ProviderOperation } from '../components/OperationSteps/ProviderOperation';
import { useTheme } from '@mui/material/styles';

interface ScrollTopProps {
  children: React.ReactElement;
}

function ScrollTop(props: ScrollTopProps) {
  const { children } = props;
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 100,
  });

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <Fade in={trigger}>
      <Box
        onClick={handleClick}
        role="presentation"
        sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 100 }}
      >
        {children}
      </Box>
    </Fade>
  );
}

function OperationPage() {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedProvider, setSelectedProvider] = useState<RemittanceProvidersOperations | null>(
    null,
  );
  const [selectedOperation, setSelectedOperation] = useState<RemittanceOperations | null>(null);

  useEffect(() => {
    const checkToken = () => {
      const token = sessionStorage.getItem('token');
      if (!token) {
        setActiveStep(0);
        setSelectedProvider(null);
        setSelectedOperation(null);
      }
    };
    checkToken();
    window.addEventListener('storage', checkToken);
    return () => window.removeEventListener('storage', checkToken);
  }, []);

  useEffect(() => {
    const handleResetOperation = () => {
      setActiveStep(0);
      setSelectedProvider(null);
      setSelectedOperation(null);
    };

    window.addEventListener('resetOperation', handleResetOperation);
    return () => window.removeEventListener('resetOperation', handleResetOperation);
  }, []);

  const steps = [
    {
      label: 'Seleccionar proveedor',
      optional: selectedProvider ? (
        <Typography variant="caption">{selectedProvider.name}</Typography>
      ) : null,
    },
    {
      label: 'Seleccionar operación',
      optional: selectedOperation ? (
        <Typography variant="caption">{selectedOperation.name}</Typography>
      ) : null,
    },
    { label: 'Formulario de operación' },
  ];

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <ProviderSelect
            onSelect={(provider) => {
              setSelectedProvider(provider);
              setSelectedOperation(null);
              setActiveStep(1);
            }}
          />
        );
      case 1:
        return (
          <OperationSelect
            operations={selectedProvider?.operations ?? []}
            onSelect={(operation) => {
              setSelectedOperation(operation);
              setActiveStep(2);
            }}
          />
        );
      case 2:
        return (
          <ProviderOperation
            provider={selectedProvider || null}
            operation={selectedOperation || null}
            onBackToProviders={handleBackToProviders}
          />
        );
      default:
        return null;
    }
  };

  const handleStepNavigation = (index: number) => {
    if (index > activeStep) {
      return;
    }

    if (index === 0) {
      setActiveStep(0);
      setSelectedProvider(null);
      setSelectedOperation(null);
    } else if (index === 1) {
      setActiveStep(1);
      setSelectedOperation(null);
    }
  };

  const handleBackToProviders = () => {
    handleStepNavigation(0);
  };

  const handleBack = () => {
    handleStepNavigation(activeStep - 1);
  };

  const handleStepClick = (index: number) => {
    handleStepNavigation(index);
  };

  const sideColumnWidth = 72;

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            visibility: activeStep > 0 ? 'visible' : 'hidden',
            minWidth: sideColumnWidth,
          }}
        >
          <IconButton onClick={handleBack} size="large">
            <ChevronLeftIcon sx={{ color: theme.palette.primary.main, fontSize: 32 }} />
          </IconButton>
          <Typography variant="caption" sx={{ mt: -0.5 }}>
            Atrás
          </Typography>
        </Box>

        <Stepper activeStep={activeStep} alternativeLabel sx={{ flexGrow: 1, minHeight: '82px' }}>
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepButton
                onClick={() => handleStepClick(index)}
                disabled={index > activeStep}
                sx={{
                  '& .MuiStepLabel-label': {
                    transition: 'color 0.2s ease-in-out',
                    color: theme.palette.primary.main,
                  },
                  '&:hover:not(.Mui-disabled)': {
                    '& .MuiStepLabel-label': {
                      color: theme.palette.text.primary,
                    },
                    '& svg': {
                      color: theme.palette.text.primary,
                    },
                  },
                }}
              >
                <StepLabel optional={step.optional}>{step.label}</StepLabel>
              </StepButton>
            </Step>
          ))}
        </Stepper>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            visibility: activeStep > 0 ? 'visible' : 'hidden',
            minWidth: sideColumnWidth,
          }}
        >
          <IconButton onClick={handleBackToProviders} size="large">
            <RestartAltIcon sx={{ color: theme.palette.primary.main, fontSize: 32 }} />
          </IconButton>
          <Typography variant="caption" sx={{ mt: -0.5 }}>
            Inicio
          </Typography>
        </Box>
      </Box>

      <Box sx={{ mt: 1, p: 2 }}>{renderStepContent()}</Box>

      <ScrollTop>
        <Fab size="small" aria-label="scroll back to top">
          <KeyboardArrowUpIcon />
        </Fab>
      </ScrollTop>
    </Box>
  );
}

export default OperationPage;
