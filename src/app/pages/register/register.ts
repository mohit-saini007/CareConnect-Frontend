
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  userData = {
    fullName: '',
    email: '',
    password: '',
    role: ''
  };

  message = '';
  errorMessage = '';
  isLoading = false;
  showPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  registerUser() {

    this.message = '';
    this.errorMessage = '';

    if (
      !this.userData.fullName ||
      !this.userData.email ||
      !this.userData.password ||
      !this.userData.role
    ) {
      this.errorMessage = 'Please fill in all fields.';
      this.cdr.detectChanges();
      return;
    }

    this.isLoading = true;

    this.authService.register(this.userData).subscribe({

      next: () => {
        this.isLoading = false;
        this.message = 'Registration successful! Redirecting to login...';
        this.cdr.detectChanges();

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },

      error: (error: HttpErrorResponse) => {

        this.isLoading = false;

        if (error.status === 409) {
          this.errorMessage =
            'This email is already registered. Please use another email.';
        } else if (error.status === 400) {
          this.errorMessage =
            error.error?.message ||
            error.error?.email ||
            'Please check your registration details.';
        } else {
          this.errorMessage =
            error.error?.message ||
            'Registration failed. Please try again.';
        }

        this.cdr.detectChanges();
      }

    });
  }
}
