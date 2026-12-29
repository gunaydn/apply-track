import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import {
  Resume,
  ResumeAnalysis,
  ResumeService,
} from 'src/app/services/resume.service';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-cv-review',
  templateUrl: './cv-review.component.html',
})
export class CvReviewComponent implements OnInit, OnDestroy {
  selectedFile: File | null = null;
  currentResume: Resume | null = null;
  analysis: ResumeAnalysis | null = null;

  isLoadingResume = true;
  isAnalyzing = false;
  showReviewWorkspace = false;
  isUploading = false;
  mobileView: 'cv' | 'review' = 'review';

  uploadError = '';
  loadError = '';
  analysisError = '';

  private resumeSubscription?: Subscription;
  private reviewLoadId = 0;

  constructor(
    private readonly resumeService: ResumeService,
    private readonly toastr: ToastrService
  ) {}

  get currentResumeFileUrl(): string {
    if (!this.currentResume?.filePath) {
      return '';
    }

    return `${environment.fileBaseUrl}${this.currentResume.filePath}`;
  }

  ngOnInit(): void {
    this.loadReviewState();

    this.resumeSubscription = this.resumeService.resumeChanged$.subscribe(
      () => {
        this.loadReviewState();
      }
    );
  }

  ngOnDestroy(): void {
    this.resumeSubscription?.unsubscribe();
  }

  setMobileView(view: 'cv' | 'review'): void {
    this.mobileView = view;
  }

  startReview(): void {
    if (!this.currentResume || this.isAnalyzing || this.analysis) {
      return;
    }

    const loadId = this.reviewLoadId;

    this.analysisError = '';
    this.isAnalyzing = true;
    this.showReviewWorkspace = true;
    this.mobileView = 'review';

    this.resumeService.analyzeCurrentResume().subscribe({
      next: (response) => {
        if (loadId !== this.reviewLoadId) {
          return;
        }

        this.analysis = response.analysis;
        this.isAnalyzing = false;
        this.mobileView = 'review';
      },
      error: (error: HttpErrorResponse) => {
        if (loadId !== this.reviewLoadId) {
          return;
        }

        this.isAnalyzing = false;
        this.analysisError = this.extractErrorMessage(
          error,
          'The CV review could not be completed. Please try again later.'
        );
      },
    });
  }

  loadReviewState(): void {
    this.reviewLoadId += 1;
    const loadId = this.reviewLoadId;

    this.isLoadingResume = true;
    this.loadError = '';
    this.analysisError = '';
    this.isAnalyzing = false;
    this.showReviewWorkspace = false;

    this.resumeService
      .getCurrentResume()
      .pipe(
        switchMap((resume) => {
          if (!resume) {
            return of({ resume: null, analysis: null });
          }

          return this.resumeService.getCurrentAnalysis().pipe(
            map((analysis) => ({ resume, analysis })),
            catchError(() => of({ resume, analysis: null }))
          );
        })
      )
      .subscribe({
        next: ({ resume, analysis }) => {
          if (loadId !== this.reviewLoadId) {
            return;
          }

          this.currentResume = resume;
          this.analysis = analysis;
          this.showReviewWorkspace = Boolean(resume && analysis);
          this.mobileView = 'review';
          this.isLoadingResume = false;
        },
        error: () => {
          if (loadId !== this.reviewLoadId) {
            return;
          }

          this.currentResume = null;
          this.analysis = null;
          this.showReviewWorkspace = false;
          this.isLoadingResume = false;
          this.loadError = 'Your CV could not be loaded.';
        },
      });
  }

  onResumeFileSelected(file: File | null): void {
    this.selectedFile = file;
    this.uploadError = '';
  }

  uploadResume(): void {
    if (!this.selectedFile || this.isUploading) {
      return;
    }

    const title = this.selectedFile.name.replace(/\.pdf$/i, '');

    this.isUploading = true;
    this.uploadError = '';

    this.resumeService.uploadResume(this.selectedFile, title).subscribe({
      next: (resume) => {
        this.currentResume = resume;
        this.selectedFile = null;
        this.isUploading = false;
        this.analysis = null;
        this.analysisError = '';
        this.showReviewWorkspace = false;

        this.toastr.success('CV uploaded successfully.');
      },
      error: (error) => {
        this.isUploading = false;

        this.uploadError =
          this.extractErrorMessage(error, 'CV could not be uploaded.');
      },
    });
  }

  private extractErrorMessage(
    error: HttpErrorResponse,
    fallback: string
  ): string {
    const message = error?.error?.message;

    if (Array.isArray(message)) {
      return message[0] || fallback;
    }

    if (typeof message === 'string' && message.trim()) {
      return message;
    }

    return fallback;
  }
}
