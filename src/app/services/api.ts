// ✅ Use this inside api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class Api {
  private readonly BASE_URL = 'https://json-placeholder.mock.beeceptor.com';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(`${this.BASE_URL}/${endpoint}`, { headers: this.getHeaders() })
      .pipe(
        tap(() => console.log(`✅ GET ${endpoint} success`)),
        catchError(this.handleError)
      );
  }

  post<T>(endpoint: string, body: any): Observable<T> {
    return this.http.post<T>(`${this.BASE_URL}/${endpoint}`, body, { headers: this.getHeaders() })
      .pipe(
        tap(() => console.log(`✅ POST ${endpoint} success`)),
        catchError(this.handleError)
      );
  }

  private handleError(error: HttpErrorResponse) {
    let message = error.error instanceof ErrorEvent
      ? `Client Error: ${error.error.message}`
      : `Server Error (${error.status}): ${error.message}`;

    console.error('❌ API Error:', message);
    alert(message);
    return throwError(() => new Error(message));
  }
}
