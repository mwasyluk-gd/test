export enum ERemittanceOperations {
  PAYMENT = 1,
  SEND = 2,
  CANCELATION = 3,
  REFUND = 4,
  REVERSION = 5,
}

export const ERemittanceOperationsName: { [key: number]: string } = {
  [ERemittanceOperations.PAYMENT]: 'Pago',
  [ERemittanceOperations.SEND]: 'Envío',
  [ERemittanceOperations.CANCELATION]: 'Anulación',
  [ERemittanceOperations.REFUND]: 'Reembolso',
  [ERemittanceOperations.REVERSION]: 'Reversa',
};

export enum ERemittancesTransactionStatuses {
  IN_PROGRESS = 1,
  PENDING = 2,
  AVAILABLE = 3,
  REJECTED = 4,
  CANCELED = 5,
  EXPIRED = 6,
  RETAINED = 7,
  PAID = 8,
  LAPSED = 9,
  REFUNDED = 10,
  BLOCKED = 11,
  CANCELED_BY_OPERATOR = 12,
  AUTHORIZED = 13,
  NULLIFIED = 14,
  REVERSED = 15,
}

export const ERemittanceTransactionStatusesName: { [key: number]: string } = {
  [ERemittancesTransactionStatuses.IN_PROGRESS]: 'En proceso',
  [ERemittancesTransactionStatuses.PENDING]: 'Pendiente',
  [ERemittancesTransactionStatuses.AVAILABLE]: 'Disponible',
  [ERemittancesTransactionStatuses.REJECTED]: 'Rechazada',
  [ERemittancesTransactionStatuses.CANCELED]: 'Cancelada',
  [ERemittancesTransactionStatuses.EXPIRED]: 'Expirada',
  [ERemittancesTransactionStatuses.RETAINED]: 'Retenida',
  [ERemittancesTransactionStatuses.PAID]: 'Pagada',
  [ERemittancesTransactionStatuses.LAPSED]: 'Vencida',
  [ERemittancesTransactionStatuses.REFUNDED]: 'Reembolsada',
  [ERemittancesTransactionStatuses.BLOCKED]: 'Bloqueada',
  [ERemittancesTransactionStatuses.CANCELED_BY_OPERATOR]: 'Cancelada por operador',
  [ERemittancesTransactionStatuses.AUTHORIZED]: 'Autorizada',
  [ERemittancesTransactionStatuses.NULLIFIED]: 'Anulada',
  [ERemittancesTransactionStatuses.REVERSED]: 'Reversión',
};

export interface RemittanceAmounts {
  amount: number;
  commissionSubagent?: number;
  commissionSubagentPercent?: number;
  fee?: number;
  isoCurrency: string;
  taxIva?: number;
  taxIvaAdvance?: number;
  taxIvaAdvancePercent?: number;
  totalIvaPercent?: number;
  totalAmount?: number;
}

export interface RemittanceIdentificationInfo {
  agencyId: number;
  agencyName: string;
  channelId: number;
  channelName: string;
  operatorId?: number;
  operatorName?: string;
  subAgentId: number;
  subAgentName: string;
  terminalId: number;
  terminalName: string;
}

export interface RemittanceOperationDates {
  createdAt?: Date;
  expiredAt?: Date;
  lastModifiedAt?: Date;
}

export interface RemittanceOperationInfo {
  approvalBy?: string;
  authorizationRequestReasonId?: number;
  authorizationRequestRequestTypeId?: number;
  comment?: string;
  createdBy?: string;
  fundDestiny?: string;
  fundOrigin?: string;
  relationship?: string;
  remittanceOperationId: number;
  remittanceProviderId?: number;
  transactionOriginId?: number;
  transactionStateId: number;
  transactionStep?: string;
  updatedBy?: string;
}

export interface Remittance {
  transactionId: string;
  statusId?: number;
  statusName?: string;
  terminalId?: number;
  terminalName?: string;
  agencyId?: number;
  agencyName?: string;
  subAgentId?: number;
  subAgentName?: string;
  operationId?: number;
  operationName?: string;
  requesterId?: number;
  requesterName?: string;
  amount?: number;
  currency?: string;
  mtn?: string;
  channelId?: number;
  channelName?: string;
  transactionCreatedAt?: Date;
  senderName?: string;
  senderMiddleName?: string;
  senderLastName?: string;
  senderSecondLastName?: string;
  senderDocumentType?: number;
  senderDocumentNumber?: string;
  receiverName?: string;
  receiverMiddleName?: string;
  receiverLastName?: string;
  receiverSecondLastName?: string;
  receiverDocumentType?: number;
  receiverDocumentNumber?: string;
  senderCountryName?: string;
  senderStateName?: string;
  senderCityName?: string;
  receiverCountryName?: string;
  receiverStateName?: string;
  receiverCityName?: string;
}

export interface RemittanceFilterRequest {
  agencyId?: number;
  agencyName?: string;
  subAgentId?: number;
  subAgentName?: string;
  terminalId?: number;
  operatorId?: number;
  transactionStateIds?: number[];
  providerIds?: number[];
  operationIds?: number[];
  senderDocumentNumber?: string;
  senderDocumentType?: number;
  startDate?: Date;
  endDate?: Date;
  transactionId?: string;
  mtn?: string;
  minAmount?: number;
  maxAmount?: number;
  currencies?: string[];
  clientIds?: string[];
  orderPropertyName?: string;
  orderDirection?: number;
}
