
import { Component } from '@angular/core';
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
    private router: Router
  ) { }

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
      return;
    }

    this.isLoading = true;

    this.authService.register(this.userData).subscribe({

      next: (response) => {
        this.isLoading = false;
        this.message = 'Registration successful! Redirecting to login...';

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },

      error: (error: HttpErrorResponse) => {

        console.log('Registration error:', error);
        console.log('Error status:', error.status);
        console.log('Error response:', error.error);

        this.isLoading = false;

        if (error.status === 409) {
          this.errorMessage =
            'This email is already registered. Please use another email.';
        }
        else if (error.status === 400) {
          this.errorMessage =
            error.error?.message ||
            error.error?.email ||
            'Please check your registration details.';
        }
        else {
          this.errorMessage =
            error.error?.message ||
            'Registration failed. Please try again.';
        }

        console.log('Displayed error message:', this.errorMessage);
      }

    });
  }
}
