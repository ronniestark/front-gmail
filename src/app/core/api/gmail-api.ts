import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  GmailConnectResponse,
  GmailExchangeRequest,
  GmailExchangeResponse,
} from '../models/api.models';

@Service()
export class GmailApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/gmail-auth`;

  getAuthorizationUrl(): Observable<GmailConnectResponse> {
    return this.http.get<GmailConnectResponse>(`${this.baseUrl}/connect`);
  }

  exchange(request: GmailExchangeRequest): Observable<GmailExchangeResponse> {
    return this.http.post<GmailExchangeResponse>(`${this.baseUrl}/exchange`, request);
  }
}