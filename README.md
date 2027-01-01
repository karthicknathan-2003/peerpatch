# PeerPatch

**Peer code review for developers who don't have a team to review their code.**

PeerPatch is a full-stack web app for solo developers and freelancers. The goal: sign in with GitHub, submit a branch from a public repository, get matched with reviewers who know your stack, and receive structured, line-level feedback.

## Contents

- [Project status](#project-status)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [API reference](#api-reference)
- [Data model](#data-model)
- [Project structure](#project-structure)

## Project status

| Area | Status |
| --- | --- |
| GitHub OAuth2 login | Done |
| JWT access tokens with rotating refresh tokens | Done |
| User profile and skills API | Done |
| Tech stack listing API | Done |
| Responsive landing and login pages | Done |
| Review board UI (search, stack filters, matching) | UI only, needs the requests API |
| Notification bell | UI only, needs the notifications API |
| Profile, new request and request detail pages | Planned |
| Side-by-side diff viewer (up to 500 changed lines) | Planned |
| Inline threaded comments and review verdicts | Planned |
| Reviewer matching and reputation points | Planned |

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, shadcn/ui (Base UI), Axios, Lucide |
| Backend | Java 21, Spring Boot 4.2, Spring Security (OAuth2 client), Spring Data JPA, Bean Validation, Lombok |
| Auth | GitHub OAuth2, JJWT 0.12 |
| Database | MySQL |
| Build | Maven (wrapper included), npm |

## Architecture

The React app talks to the Spring Boot API.

### Security decisions

- **Short-lived access token** is kept in memory only, never in `localStorage`.
- **Refresh token** lives in an `HttpOnly` cookie scoped to `/api/auth`.
- **Only a SHA-256 hash** of the refresh token is stored in the database.
- **Rotation on every refresh.** A used token is revoked and cannot be replayed.
- **One active session per user.** A new login revokes earlier refresh tokens.
- **No self-promotion.** The profile API rejects attempts to set the `ADMIN` role.

On the client, an Axios interceptor catches a `401`, refreshes the token once and retries the request. Parallel failures share a single refresh call, so the token is not rotated several times at once.

## Getting started

### Prerequisites

- JDK 21
- Node.js 20.19+ or 22.12+
- MySQL 8
- A GitHub account

### 1. Clone the repository

```bash
git clone https://github.com/karthicknathan-2003/peerpatch.git   # download the source
cd peerpatch                                                     # enter the project root
```

### 2. Create a GitHub OAuth app

Go to **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App** and use:

| Field | Value |
| --- | --- |
| Homepage URL | `http://localhost:5173` |
| Authorization callback URL | `http://localhost:8080/login/oauth2/code/github` |

Copy the client ID and generate a client secret.

### 3. Create the database

```sql
-- Database used by the backend; tables are created by Hibernate on startup
CREATE DATABASE peerpatch;
```

### 4. Configure the backend

`application.properties` is git-ignored, so create it at `peerpatch-backend/src/main/resources/application.properties`. Secrets are read from environment variables and stay out of the file.

```properties
# Database connection
spring.datasource.url=jdbc:mysql://localhost:3306/peerpatch
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

# Create and update tables automatically (local development only)
spring.jpa.hibernate.ddl-auto=update

# GitHub OAuth2 client
spring.security.oauth2.client.registration.github.client-id=${GITHUB_CLIENT_ID}
spring.security.oauth2.client.registration.github.client-secret=${GITHUB_CLIENT_SECRET}
spring.security.oauth2.client.registration.github.scope=read:user,user:email,public_repo

# Base64-encoded signing key for access tokens
app.jwt.secret=${JWT_SECRET}
# Access token lifetime in milliseconds (15 minutes)
app.jwt.expiration=900000
# Refresh token lifetime in milliseconds (7 days)
app.jwt.refresh-expiration=604800000

# Where to send the browser after login
app.frontend.url=http://localhost:5173
# Set to true when serving over HTTPS
app.cookie.secure=false
```

Then export the variables in the terminal that will run the backend:

```bash
export DB_USERNAME=root                                  # your MySQL user
export DB_PASSWORD='your-password'                       # your MySQL password
export GITHUB_CLIENT_ID='your-client-id'                 # from the OAuth app
export GITHUB_CLIENT_SECRET='your-client-secret'         # from the OAuth app
export JWT_SECRET="$(openssl rand -base64 64 | tr -d '\n')"  # random signing key on one line
```

### 5. Run the backend

```bash
cd peerpatch-backend       # backend module
sh mvnw spring-boot:run    # starts on http://localhost:8080 (Windows: mvnw.cmd spring-boot:run)
```

### 6. Seed the tech stacks

The `tech_stacks` table starts empty. Add some rows after the first startup:

```sql
-- Options shown in profile skills and board filters
INSERT INTO tech_stacks (name, category) VALUES
  ('React', 'FRONTEND'),
  ('Spring Boot', 'BACKEND'),
  ('Java', 'LANGUAGE'),
  ('TypeScript', 'LANGUAGE'),
  ('MySQL', 'DATABASE'),
  ('Docker', 'DEVOPS');
```

### 7. Run the frontend

In a second terminal:

```bash
cd peerpatch-frontend   # frontend module
npm install             # install dependencies
npm run dev             # starts on http://localhost:5173
```

Other scripts:

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
npm run lint      # run ESLint
```

## API reference

Every `/api/**` route needs an `Authorization: Bearer <token>` header, except `/api/auth/**`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/oauth2/authorization/github` | Start GitHub sign-in |
| `POST` | `/api/auth/refresh` | Issue a new access token and rotate the refresh cookie |
| `POST` | `/api/auth/logout` | Revoke the refresh token and clear the cookie |
| `GET` | `/api/me` | Current user's profile |
| `PUT` | `/api/me` | Update the current user's profile |
| `GET` | `/api/users/{id}` | Another user's profile |
| `GET` | `/api/tech-stacks` | All tech stacks, sorted by name |

### Update profile

All top-level fields are optional. Omitted fields are left unchanged.

```jsonc
// PUT /api/me
{
  "name": "Jane Doe",          // up to 100 characters
  "bio": "Backend developer",  // up to 1000 characters
  "role": "REVIEWER",          // DEVELOPER or REVIEWER
  "yearsExperience": 4,        // 0 to 50
  "availableForReview": true,  // opt in to reviewer matching
  "skills": [                  // replaces the whole list, up to 30 entries
    {
      "techStackId": 1,        // id from /api/tech-stacks
      "level": "ADVANCED",     // BEGINNER, INTERMEDIATE, ADVANCED or EXPERT
      "strongIn": true         // marks a strength
    }
  ]
}
```

## Data model

| Table | Purpose |
| --- | --- |
| `users` | GitHub identity, profile, role, availability and reputation |
| `tech_stacks` | Master list of technologies |
| `user_skills` | A user's skills with level and "strong in" flag |
| `refresh_tokens` | Hashed refresh tokens with expiry and revocation state |

## Project structure

```text
peerpatch
├── peerpatch-backend
│   └── src/main/java/com/peerpatch/app
│       ├── config/        # security rules and cookie settings
│       ├── controller/    # REST endpoints
│       ├── dto/           # request and response records
│       ├── entity/        # JPA entities
│       ├── enums/         # roles and skill levels
│       ├── repository/    # Spring Data repositories
│       ├── security/      # JWT filter, token utility, OAuth2 success handler
│       └── service/       # business logic
└── peerpatch-frontend
    └── src
        ├── api/           # Axios client and token refresh
        ├── components/    # shared components and shadcn/ui primitives
        ├── context/       # auth provider and OAuth callback page
        ├── lib/           # utilities
        └── pages/         # home, login and review board
```

## Author

**Karthick Nathan** · [@karthicknathan-2003](https://github.com/karthicknathan-2003)
