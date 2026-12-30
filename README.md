# ApplyTrack

ApplyTrack is a full-stack web application that helps job seekers organize their applications, track progress, and improve their resumes through AI-powered feedback.

**Live application:** [www.applytrack.dev](https://www.applytrack.dev)

## Features

- Manage job applications, statuses, notes, and follow-up dates.
- Track application statistics and progress through a dashboard.
- Search and filter applications by company, position, location, and status.
- Upload, preview, and manage PDF resumes.
- Receive AI-powered resume feedback, scores, and improvement suggestions.
- Access a responsive interface with Progressive Web App support.
- Secure user accounts with JWT-based authentication.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Angular, TypeScript, Tailwind CSS, RxJS, PDF.js |
| Backend | NestJS, Node.js, TypeScript, REST API, Mongoose |
| Database | MongoDB |
| AI Integration | OpenAI API |
| Infrastructure | Contabo VPS, Docker, Coolify, Cloudflare |
| Backup | Restic, Cloudflare R2 |

## Architecture

```text
Angular Frontend
      |
      | REST API
      v
NestJS Backend
      |
      +-- MongoDB (Docker)
      +-- Persistent PDF storage
      +-- OpenAI API
```

The frontend and backend are maintained separately. This repository contains the Angular frontend.

## AI-Powered Resume Review

The resume review feature uses the OpenAI API to generate structured feedback, including an overall score, strengths, detected issues, and actionable suggestions.

Analysis results are cached based on resume content to reduce duplicate requests and unnecessary API usage.

## Deployment

ApplyTrack is deployed on a Contabo VPS using Coolify and Docker. The application was migrated from separate cloud hosting services to a self-managed infrastructure, including MongoDB and persistent file storage.

The deployment uses Cloudflare for DNS and Restic with Cloudflare R2 for PDF backups.

## Getting Started

### Prerequisites

- Node.js compatible with the Angular version used in this repository
- npm

### Installation

```bash
git clone https://github.com/gunaydn/apply-track.git
cd apply-track
npm ci
npm start
```

The frontend runs at `http://localhost:4200`.

To connect to a local backend, configure the appropriate API and file-storage URLs in `src/environments/environment.ts`. Backend-dependent features require a running API, and push notifications require Firebase configuration.

### Production Build

```bash
npm run build
```

### Tests

```bash
npm test
```

## Roadmap

- Browser extension for saving job listings directly to ApplyTrack.
- Job description and resume matching.
- Improved application analytics.
- Additional reporting and export options.

## Author

Developed by [Kaan Cem Günaydın](https://github.com/gunaydn).

[LinkedIn](https://www.linkedin.com/in/kaangunaydn/) · [Live Demo](https://www.applytrack.dev)
