import { EmailCategory } from './category';

export interface Credentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  expiresAtUtc: string;
}

export interface RegisterResponse {
  id: number;
  username: string;
}

export interface EmailItem {
  id: number;
  subject: string;
  from: string;
  snippet: string;
  receivedAtUtc: string;
  category: EmailCategory;
  confidence: number; // 0..1
  classifiedByRule: boolean;
}

export interface SyncResult {
  newEmailsFetched: number;
  newEmailsClassified: number;
  syncedAtUtc: string;
}

export interface ClassifyRequest {
  subject: string;
  body: string;
}

export interface ClassifyResponse {
  predictedCategory: EmailCategory | number;
  confidence: number;
}

export interface GmailConnectResponse {
  authorizationUrl: string;
}

export interface GmailExchangeRequest {
  code: string;
  state: string;
}

export interface GmailExchangeResponse {
  message: string;
  email: string;
}