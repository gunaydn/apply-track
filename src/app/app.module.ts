import { NgModule, isDevMode } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrModule } from 'ngx-toastr';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ApplicationsComponent } from './pages/applications/applications.component';
import { ApplicationFormComponent } from './pages/application-form/application-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ApplicationDetailComponent } from './pages/application-detail/application-detail.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { ServiceWorkerModule } from '@angular/service-worker';
import { AuthInterceptor } from './interceptors/auth.interceptor';
import { CvReviewComponent } from './pages/cv-review/cv-review.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { ResumeUploadComponent } from './shared/resume-upload/resume-upload.component';
import { ResumeCardComponent } from './shared/resume-card/resume-card.component';
import { ResumeViewerComponent } from './shared/resume-viewer/resume-viewer.component';
import { CvReviewPanelComponent } from './shared/cv-review-panel/cv-review-panel.component';

@NgModule({
  declarations: [
    AppComponent,
    DashboardComponent,
    ApplicationsComponent,
    ApplicationFormComponent,
    ApplicationDetailComponent,
    CvReviewComponent,
    NotFoundComponent,
    ResumeUploadComponent,
    ResumeCardComponent,
    ResumeViewerComponent,
    CvReviewPanelComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule,
    BrowserAnimationsModule,
    ToastrModule.forRoot({
      positionClass: 'toast-top-right',
      timeOut: 2200,
      closeButton: false,
      progressBar: true,
      preventDuplicates: true,
      maxOpened: 1,
      autoDismiss: true,
    }),
    ServiceWorkerModule.register('firebase-messaging-sw.js', {
      enabled: !isDevMode(),
      // Combined worker: Angular ngsw (offline/PWA) + Firebase messaging.
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
