
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './jobs.html',
  styleUrl: './jobs.css'
})
export class Jobs implements OnInit {

  private apiUrl = 'https://careconnect-backend-production-fdc77288.up.railway.app/api/jobs';
  private applicationUrl = 'https://careconnect-backend-production-fdc77288.up.railway.app/api/applications';

  searchKeyword = '';
  selectedJobType = '';

  jobs: any[] = [];

  isLoading = false;
  errorMessage = '';

  applicationMessage = '';
  applicationError = '';

  applyingJobId: number | null = null;

  // Stores IDs of jobs the student has already applied for
  appliedJobIds: number[] = [];

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadJobs();
    this.loadMyApplications();
  }

  // Add JWT token to API requests
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Load all available jobs
  loadJobs(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    this.http.get<any[]>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({

      next: (response) => {

        this.jobs = Array.isArray(response) ? response : [];

        this.isLoading = false;

        this.cdr.detectChanges();

        console.log('Jobs loaded:', this.jobs);
      },

      error: (error) => {

        console.error('Load jobs error:', error);

        this.isLoading = false;
        this.errorMessage = 'Unable to load jobs. Please login again.';

        this.cdr.detectChanges();
      }
    });
  }

  // Load applications already submitted by the student
  loadMyApplications(): void {

    const role = localStorage.getItem('userRole');

    if (role !== 'STUDENT') {
      return;
    }

    this.http.get<any[]>(
      `${this.applicationUrl}/my-applications`,
      { headers: this.getHeaders() }
    ).subscribe({

      next: (response) => {

        const applications = Array.isArray(response) ? response : [];

        this.appliedJobIds = applications
          .filter(application =>
            application.status !== 'WITHDRAWN'
          )
          .map(application => Number(application.jobId));

        console.log('Previously applied job IDs:', this.appliedJobIds);

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Load my applications error:', error);

      }
    });
  }

  // Search and filter jobs
  searchJobs(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    let url = this.apiUrl;

    if (this.searchKeyword.trim()) {

      url += '/search?keyword=' +
        encodeURIComponent(this.searchKeyword.trim());

    } else if (this.selectedJobType) {

      url += '/filter/type?jobType=' +
        encodeURIComponent(this.selectedJobType);
    }

    this.http.get<any[]>(url, {
      headers: this.getHeaders()
    }).subscribe({

      next: (response) => {

        let results = Array.isArray(response) ? response : [];

        if (this.selectedJobType && this.searchKeyword.trim()) {

          results = results.filter(job =>
            job.jobType?.toUpperCase() ===
            this.selectedJobType.toUpperCase()
          );
        }

        this.jobs = results;

        this.isLoading = false;

        this.cdr.detectChanges();

        console.log('Search results:', this.jobs);
      },

      error: (error) => {

        console.error('Search jobs error:', error);

        this.isLoading = false;
        this.errorMessage = 'Search failed. Please try again.';

        this.cdr.detectChanges();
      }
    });
  }

  // Clear search and filters
  clearSearch(): void {

    this.searchKeyword = '';
    this.selectedJobType = '';

    this.applicationMessage = '';
    this.applicationError = '';

    this.loadJobs();
  }

  // Apply for a job
  applyForJob(jobId: number): void {

    this.applicationMessage = '';
    this.applicationError = '';

    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');

    if (!token) {

      this.applicationError = 'Please login first.';
      return;
    }

    if (role !== 'STUDENT') {

      this.applicationError = 'Only students can apply for jobs.';
      return;
    }

    if (this.applyingJobId !== null) {
      return;
    }

    if (this.appliedJobIds.includes(jobId)) {

      this.applicationMessage = 'You have already applied for this job.';
      return;
    }

    this.applyingJobId = jobId;

    this.cdr.detectChanges();

    this.http.post<any>(
      this.applicationUrl,
      { jobId: jobId },
      { headers: this.getHeaders() }
    ).subscribe({

      next: (response) => {

        this.applyingJobId = null;

        if (!this.appliedJobIds.includes(jobId)) {
          this.appliedJobIds.push(jobId);
        }

        this.applicationMessage =
          `Successfully applied for ${response?.jobTitle || 'this job'}!`;

        console.log('Application submitted successfully:', response);

        this.cdr.detectChanges();
      },

      error: (error) => {

        this.applyingJobId = null;

        console.error('Application error:', error);

        if (error.status === 409) {

          this.applicationError =
            'You have already applied for this job.';

          if (!this.appliedJobIds.includes(jobId)) {
            this.appliedJobIds.push(jobId);
          }

        } else {

          this.applicationError =
            error.error?.message ||
            error.error?.detail ||
            'Unable to apply for this job. Please try again.';
        }

        this.cdr.detectChanges();
      },

      complete: () => {

        this.applyingJobId = null;

        this.cdr.detectChanges();
      }
    });
  }

}
