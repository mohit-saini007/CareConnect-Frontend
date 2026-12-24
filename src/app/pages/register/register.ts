import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
    // alert('Registration button is working!');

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

      error: (error) => {
        this.isLoading = false;

        this.errorMessage =
          error.error?.message ||
          error.error?.email ||
          'Registration failed. Please check your details and try again.';
      }

    });
  }
}