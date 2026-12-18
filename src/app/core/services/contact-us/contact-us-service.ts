import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';

import {
  addDoc,
  collection,
  getFirestore,
  Firestore,
  serverTimestamp,
  doc,
  updateDoc,
} from 'firebase/firestore';

import { from, Observable, throwError, switchMap, map, catchError, of } from 'rxjs';

import { environment } from '../../environment/environment';

export interface ContactInquiry {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  eventType: string;
  eventDate: string;
  budget: string;
  message: string;
}

export interface ContactApiResponse {
  success: boolean;
  message: string;
  statusUpdated?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ContactUsService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'https://movex-email-sender.vercel.app/api/movex-contact-us-emails';

  private app?: FirebaseApp;
  private db?: Firestore;

  private getDatabase(): Firestore {
    if (!isPlatformBrowser(this.platformId)) {
      throw new Error('Firebase is only available in the browser.');
    }

    if (!this.db) {
      this.app = getApps().length ? getApps()[0] : initializeApp(environment.firebase);

      this.db = getFirestore(this.app);
    }

    return this.db;
  }

  /**
   * STEP 1:
   * Save inquiry in Firestore.
   * Initial sentEmail status is Pending.
   */
  saveInquiry(data: ContactInquiry): Observable<string> {
    try {
      const db = this.getDatabase();

      return from(
        addDoc(collection(db, 'Web-Emails'), {
          ...data,
          status: 'new',
          source: 'website',
          sentEmail: 'Pending',
          createdAt: serverTimestamp(),
        }).then((docRef) => docRef.id),
      );
    } catch (error) {
      return throwError(() => error);
    }
  }

  /**
   * STEP 2:
   * Send inquiry email through Vercel API.
   *
   * STEP 3:
   * After successful email sending,
   * update the same Firestore document to Success.
   */
  sendEmail(data: ContactInquiry, documentId: string): Observable<ContactApiResponse> {
    return this.http.post<ContactApiResponse>(this.apiUrl, data).pipe(
      switchMap((response) => {
        try {
          const db = this.getDatabase();
          const inquiryRef = doc(db, 'Web-Emails', documentId);

          return from(
            updateDoc(inquiryRef, {
              sentEmail: 'Success',
            }),
          ).pipe(
            map(() => ({
              ...response,
              statusUpdated: true,
            })),

            catchError((error) => {
              console.error('Email sent successfully, but Firebase status update failed:', error);

              // Do not resend the email.
              return of({
                ...response,
                statusUpdated: false,
              });
            }),
          );
        } catch (error) {
          console.error('Email sent successfully, but Firebase status update failed:', error);

          return of({
            ...response,
            statusUpdated: false,
          });
        }
      }),
    );
  }
}
