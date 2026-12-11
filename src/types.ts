export type AmsaConfig = {
    publicKey: string;
    retry?: ScriptDownloadRetryStrategy;
}

export type AmsaConnectParams = {
    publicKey: string;
    params: OpenCallParams;
    events?: OpenCallEvents;
}

export type OpenCallParams = {
    queueId: number;
    callerEmail: string;
    callerName?: string;
    callerMetadata?: Record<string, any>;
}

export type CreateCallerParams = {
    queueId: number;
    name?: string;
    email?: string;
    metadata?: Record<string, any>;
}

export type UpdateCallerParams = {
    callerId: number;
    name?: string;
    email?: string;
    metadata?: Record<string, any>;
}

export type ConnectionEvents = {
  onOpen?: () => void;
  onQueued?: (info: { callId: string; position: number }) => void;
  onConnected?: (info: { callId: string; startedAt: string }) => void;
  onCallEnded?: (result: CallResult) => void;
}

export type OpenCallEvents = {
  onSuccess?: (result: CallResult) => void;
  onCancel?: (result: CallResult) => void;
  onError?: (error: CallError) => void;
  onClose?: (summary: { callId?: string; status: CallResult['status'] | 'error' | 'dismissed' }) => void;
}

export type CallEndReason =
  | 'completed'           // normal hang-up by either side
  | 'abandoned'         // caller left before connecting
  | 'dropped'             // connection lost and not recovered
  | 'unavailable'           // queue closed or nobody available
  | 'error';

export type CallResult = {
  callId: string;
  status: 'completed' | 'cancelled' | 'failed';
  reason: CallEndReason;
  durationSeconds: number;
  waitedSeconds: number;
  rating?: number;
}

export type CallError = {
  code: 'INVALID_KEY' | 'ORIGIN_NOT_ALLOWED' | 'LINE_CLOSED' | 'NO_BALANCE'
      | 'MIC_DENIED' | 'MIC_NOT_FOUND' | 'NETWORK' | 'TOKEN_INVALID'
      | 'RATE_LIMITED' | 'UNKNOWN';
  message: string;
  recoverable: boolean;      // true if retrying could work
  callId?: string;
}

export type AvailabilityResult = {
    waitTimeInMinutes: number;
}

export type AmsaContext = {
    isOpen: boolean;
    openCall: (params: OpenCallParams, events?: OpenCallEvents) => Promise<void>;
    closeCall: () => Promise<void>;
    getAvailability: () => Promise<AvailabilityResult>;
}

export interface ScriptDownloadRetryStrategy {
    maxAttempt?: number;
    interval?: number;
}