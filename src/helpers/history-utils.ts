import { TrackingItem } from '../apis/responses/tracking-response';
import {
  ERemittanceOperationsName,
  ERemittanceTransactionStatusesName,
} from '../types/Remittances';

export const getGlobalContext = (items: TrackingItem[]) => {
  if (!items || items.length === 0) return null;

  let agency = null;
  let operator = null;
  let terminal = null;
  let operationType = null;
  let currency = null;

  for (const item of items) {
    const headers = (item.data as any)?.request?.headers;
    if (headers) {
      if (!agency) agency = headers.Agency_id || headers.agency_id || headers.AgencyId;
      if (!operator) operator = headers.Operator_id || headers.operator_id || headers.OperatorId;
      if (!terminal) terminal = headers.Terminal_id || headers.terminal_id || headers.TerminalId;
      if (!currency) currency = headers.Operation_currency_id;
    }
    if (agency && operator && terminal) break;
  }

  for (const item of items) {
    if (item.description) {
      const opMatch = item.description.match(/operationId:\s*(\d+)/);
      if (opMatch && opMatch[1]) {
        const id = parseInt(opMatch[1], 10);
        const name = ERemittanceOperationsName[id];
        if (name) {
          operationType = name;
          break;
        }
      }
    }
  }

  if (agency || operator || terminal || operationType || currency) {
    return { agency, operator, terminal, operationType, currency };
  }

  return null;
};

export const parseLoyaltyInfo = (items: TrackingItem[]) => {
  if (!items || items.length === 0) return null;

  for (const item of items) {
    const data = item.data as any;
    const root = data?.content || data?.processResult;

    if (root && root.memberPointsBalance && Array.isArray(root.memberPointsBalance)) {
      const balanceInfo = root.memberPointsBalance[0];
      const currencies = balanceInfo?.memberCurrencies || [];

      const pointCurrency =
        currencies.find((c: any) => c.currencyName === 'Puntos Rialex') ||
        currencies.find((c: any) => c.pointsBalance > 0);

      if (pointCurrency) {
        return {
          programName: root.programName || 'Programa de lealtad',
          points: pointCurrency.pointsBalance,
          currencyName: pointCurrency.currencyName,
          membershipId: root.memberShipNumber,
        };
      }
    }
  }
  return null;
};

export const parseBusinessContext = (description: string) => {
  if (!description) return null;
  const stateMatch = description.match(/transactionStateId:\s*(\d+)/);
  const opMatch = description.match(/operationId:\s*(\d+)/);

  let statusName = null;
  let operationName = null;

  if (stateMatch && stateMatch[1]) {
    statusName = ERemittanceTransactionStatusesName[parseInt(stateMatch[1], 10)];
  }
  if (opMatch && opMatch[1]) {
    operationName = ERemittanceOperationsName[parseInt(opMatch[1], 10)];
  }
  return { statusName, operationName };
};

export const getFriendlyType = (item: TrackingItem) => {
  const type = item.type || '';
  if (type === 'PaymentSearchFormService') return 'Búsqueda';
  if (type === 'PaymentSearchService') return 'Consulta';
  if (type === 'AuthorizePaymentService') return 'Autorización';
  if (type === 'ConfirmationPaymentService') return 'Confirmación';
  if (type === 'TransnetworkClientService') return 'Proveedor Externo';
  if (type === 'PostConfirmationPaymentStepParam') return 'Finalización';
  if (type === 'Information') return 'Sistema';
  if (item.description?.includes('WalletCore') || item.description?.includes('PointAccumulation'))
    return 'Acumulación Puntos';

  if (!isNaN(Number(type))) {
    const opName = ERemittanceOperationsName[Number(type)];
    return opName ? `Proceso: ${opName}` : 'Proceso Interno';
  }
  return type;
};

export const formatDescription = (description: string, friendlyType: string) => {
  if (!description) return '-';

  if (friendlyType === 'Proveedor Externo') {
    const parts = description.split(' - ');
    if (parts.length >= 3) {
      return parts[2].trim() + ' - ' + parts[3].trim();
    }
  }

  return description;
};

export const getStepNumber = (item: TrackingItem): number | null => {
  const content = (item.data as any)?.content;
  if (!content) return null;
  if (typeof content.ActualStepCount === 'number') return content.ActualStepCount;
  if (content.Transaction && typeof content.Transaction.ActualStepCount === 'number')
    return content.Transaction.ActualStepCount;
  return null;
};

export const getMaxSteps = (items: TrackingItem[]): number => {
  let max = 0;
  items.forEach((item) => {
    const content = (item.data as any)?.content;
    let total = 0;
    if (content?.TotalStepsCount) total = content.TotalStepsCount;
    else if (content?.Transaction?.TotalStepsCount) total = content.Transaction.TotalStepsCount;
    if (total > max) max = total;
  });
  return max;
};

export const getTransactionAmount = (items: TrackingItem[]) => {
  if (!items || items.length === 0) return null;

  for (const item of items) {
    const content = (item.data as any)?.content;

    if (content && Array.isArray(content.FieldOutputs)) {
      const amountField = content.FieldOutputs.find(
        (f: any) => f.PropertyName === 'Amount' || f.FieldName === 'Monto',
      );

      if (amountField && amountField.Value) {
        return {
          amount: amountField.Value,
        };
      }
    }

    if (content?.transaction?.amountsInfo) {
      return {
        amount: content.transaction.amountsInfo.amount,
      };
    }
  }
  return null;
};

export const cleanDescription = (text: string) => {
  if (!text) return '';

  let cleaned = text;

  cleaned = cleaned.split(/ - Paso:/i)[0]; // Elimina UUID de paso
  cleaned = cleaned.split(/ - operationId:/i)[0]; // Elimina ID

  cleaned = cleaned.replace(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g, ''); // Elimina cualquier UUID restante

  cleaned = cleaned.replace(/ - [A-Z][a-zA-Z0-9]{15,} - /g, ' - '); // Elimina métodos CamelCase

  cleaned = cleaned.trim().replace(/-$/, '').trim(); // Elimina espacios blancos

  return cleaned;
};
