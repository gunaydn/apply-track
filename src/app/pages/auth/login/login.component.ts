import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  @ViewChild('forgotEmailInput') forgotEmailInput?: ElementRef<HTMLInputElement>;

  isLoading = false;
  errorMessage = '';

  isForgotPasswordOpen = false;
  isForgotPasswordLoading = false;
  isForgotPasswordSuccess = false;
  forgotPasswordError = '';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  forgotPasswordForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Drop any stale session before attempting a fresh login.
    this.authService.logout();

    const formValue = this.loginForm.getRawValue();
    const email = formValue.email!.trim().toLowerCase();
    const password = formValue.password!;

    this.authService
      .login({
        email,
        password,
      })
      .subscribe({
        next: (response) => {
          this.authService.saveAuthData(response);

          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          const safeReturnUrl =
            returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')
              ? returnUrl
              : '/';

          this.router.navigateByUrl(safeReturnUrl);
        },
        error: (err) => {
          console.error('Login failed', err);
          this.isLoading = false;

          if (err?.status === 0) {
            this.errorMessage =
              'Cannot reach the server. Check your connection and try again.';
            return;
          }

          if (err?.status === 401) {
            this.errorMessage = 'Email or password is incorrect.';
            return;
          }

          this.errorMessage = 'Login failed. Please try again.';
        },
      });
  }

  openForgotPassword(): void {
    this.isForgotPasswordOpen = true;
    this.isForgotPasswordLoading = false;
    this.isForgotPasswordSuccess = false;
    this.forgotPasswordError = '';
    this.forgotPasswordForm.reset({
      email: this.loginForm.get('email')?.value || '',
    });

    setTimeout(() => this.forgotEmailInput?.nativeElement.focus());
  }

  closeForgotPassword(): void {
    if (this.isForgotPasswordLoading) {
      return;
    }

    this.isForgotPasswordOpen = false;
    this.isForgotPasswordSuccess = false;
    this.forgotPasswordError = '';
    this.forgotPasswordForm.reset();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isForgotPasswordOpen) {
      this.closeForgotPassword();
    }
  }

  onForgotPasswordSubmit(): void {
    if (this.isForgotPasswordLoading || this.isForgotPasswordSuccess) {
      return;
    }

    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }

    this.isForgotPasswordLoading = true;
    this.forgotPasswordError = '';

    const email = this.forgotPasswordForm.getRawValue().email!.trim().toLowerCase();

    this.authService.forgotPassword(email).subscribe({
      next: () => {
        this.isForgotPasswordLoading = false;
        this.isForgotPasswordSuccess = true;
      },
      error: () => {
        this.isForgotPasswordLoading = false;
        this.forgotPasswordError =
          'Something went wrong. Please try again.';
      },
    });
  }
}
