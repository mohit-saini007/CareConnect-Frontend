import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './applications.html',
  styleUrl: './applications.css'
})
export class Applications implements OnInit {

  private apiUrl = 'https://careconnect-backend-production-fdc77288.up.railway.app/api/applications';

  applications: any[] = [];

  userRole = '';
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.userRole = localStorage.getItem('userRole') || '';
    this.loadApplications();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  loadApplications(): void {

    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    const endpoint = this.userRole === 'RECRUITER'
      ? `${this.apiUrl}/recruiter`
      : `${this.apiUrl}/my-applications`;

    this.http.get<any[]>(endpoint, {
      headers: this.getHeaders()
    }).subscribe({

      next: (response) => {
        this.applications = Array.isArray(response) ? response : [];
        this.isLoading = false;

        this.cdr.detectChanges();

        console.log('Applications loaded:', this.applications);
      },

      error: (error) => {
        console.error('Applications error:', error);

        this.isLoading = false;
        this.errorMessage = 'Unable to load applications. Please login again.';

        this.cdr.detectChanges();
      }
    });
  }

  updateStatus(applicationId: number, status: string): void {

    this.successMessage = '';
    this.errorMessage = '';

    const url = `${this.apiUrl}/${applicationId}/status?status=${status}`;

    this.http.put(url, {}, {
      headers: this.getHeaders()
    }).subscribe({

      next: () => {
        this.successMessage = `Application ${status.toLowerCase()} successfully.`;
        this.loadApplications();
      },

      error: (error) => {
        console.error('Status update error:', error);
        this.errorMessage = 'Unable to update application status.';
        this.cdr.detectChanges();
      }
    });
  }

  withdrawApplication(applicationId: number): void {

    if (!confirm('Are you sure you want to withdraw this application?')) {
      return;
    }

    this.http.put(
      `${this.apiUrl}/${applicationId}/withdraw`,
      {},
      { headers: this.getHeaders() }
    ).subscribe({

      next: () => {
        this.successMessage = 'Application withdrawn successfully.';
        this.loadApplications();
      },

      error: (error) => {
        console.error('Withdraw error:', error);
        this.errorMessage = 'Unable to withdraw application.';
        this.cdr.detectChanges();
      }
    });
  }

}