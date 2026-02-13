export interface RemittanceApiResult<T> {
  success: boolean;
  result: T | { message: string };
}

export interface RemittanceProvidersOperations {
  id: string;
  name: string;
  operations: RemittanceOperations[];
}

export interface RemittanceOperations {
  id: string;
  name: string;
}

export type RemittanceOperationReponse = RemittanceApiResult<{
  form: FormBlock;
  transaction: TransactionBlock;
}>;

export interface RemittanceOperationRequest {
  FieldInputs: FieldRequest[];
  transaction: TransactionBlock;
}

export type FieldRequest = {
  parentPropertyName?: string | null;
  propertyName?: string | null;
  value?: string | number | boolean | ValidValue[] | null;
};

export type FieldRequestArray = FieldRequest[];

interface FormBlock {
  fieldOutputs: FieldOutput[];
  actions: Action[];
}

export interface TransactionBlock {
  actualStepCount: number;
  totalStepsCount: number;
  previousStepId: string | null;
  actualStepId: string;
  nextStepId: string | null;
  transactionId: string;
}

export interface ValidValue {
  id: string;
  name: string;
}

export interface FieldOutput {
  controlType: string;
  fieldName: string;
  readOnly: boolean;
  propertyName: string;
  dataType: string;
  value: string;
  sectionName: string;
  parentPropertyName: string;
  isOptional: boolean;
  validValues: ValidValue[];
  regularExpressions: RegularExpression[];
  placeholder?: string | null;
  sourceUrl: string | null;
  dependsOn: string[] | null;
  triggersUpdate: string[] | null;
}

interface RegularExpression {
  expression: string;
  message: string;
}

interface Action {
  id: number;
  name: string;
  url: string;
}

export interface ErrorResponse {
  errorCode?: string | null;
  errorDescription?: string | null;
}

export const ResetValuesByControlType: Record<string, any> = {
  Dropdown: {},
  DatePicker: '',
  Input: '',
};
