# CareerTrack — Job & Internship Application Manager

CareerTrack is a MERN-stack web application that helps students organize job and internship applications in one workspace.

## Features
- User registration and login with JWT authentication and hashed passwords.
- Create, view, update and delete job/internship application records.
- Track status: Applied, Shortlisted, Interview, Selected and Rejected.
- Search by company or role; filter by status; sort by application date.
- Dashboard summary cards and responsive interface.
- Per-user data access: users can only view and modify their own applications.
- Server-side validation, consistent API errors, security headers and basic rate limiting.

## Technology stack
- Frontend: React 18, Vite, Lucide React, CSS
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Authentication: JSON Web Tokens and bcryptjs

## Architecture
`client/` contains the React single-page application. It calls the REST API under `/api`.
`server/` contains Express routes, authentication middleware and Mongoose models.
The API verifies the JWT before allowing application data operations. Every application query is scoped to the authenticated user's ID.

## Requirements
- Node.js 18 or later
- npm
- MongoDB local instance or MongoDB Atlas connection string

## Setup
1. Clone the repository.
2. Install root tools:
   ```bash
   npm install
   ```
3. Install backend and frontend dependencies:
   ```bash
   npm run install:all
   ```
4. Create `server/.env` by copying `server/.env.example`. Set `MONGODB_URI` and a long, random `JWT_SECRET`.
5. Start MongoDB if using a local database.
6. Run both applications:
   ```bash
   npm run dev
   ```
7. Open `http://localhost:5173`. The API runs on `http://localhost:5000`.

For separate terminals, run `npm run dev --prefix server` and `npm run dev --prefix client`.

## Environment variables
| Variable | Description |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign session tokens |
| `CLIENT_URL` | Allowed frontend origin |
| `NODE_ENV` | Runtime environment |

Optional frontend API override: create `client/.env` with `VITE_API_URL=http://localhost:5000/api`.

## API overview
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Sign in | No |
| GET | `/api/auth/me` | Get current user | Yes |
| GET | `/api/applications` | List/search/filter/sort applications | Yes |
| POST | `/api/applications` | Create application | Yes |
| PUT | `/api/applications/:id` | Update application | Yes |
| DELETE | `/api/applications/:id` | Delete application | Yes |
| GET | `/api/health` | API health check | No |

## Manual test checklist
- [ ] Register with valid details; verify duplicate email is rejected.
- [ ] Try invalid email and a password shorter than 8 characters.
- [ ] Log out and log in with the registered credentials.
- [ ] Add an application and verify it appears in the list.
- [ ] Edit its details and status; verify the updated values.
- [ ] Search by company and role; test each status filter.
- [ ] Test newest-first and oldest-first sorting.
- [ ] Delete a record and verify it disappears.
- [ ] Register a second account and verify it cannot see the first account's records.
- [ ] Test invalid job URL and required fields.
- [ ] Check the layout on desktop and mobile widths.

## Code0 development log (complete with your real usage)
The assessment requires use of the Code0 VS Code extension. Use Code0 while developing and record 3–5 genuine activities below. Do not claim that an activity happened unless you performed it and verified the result.

| Activity | What I asked Code0 to help with | What I independently checked | Final outcome |
|---|---|---|---|
| 1. API implementation | [Fill in what you actually asked] | [Fill in tests/review you performed] | [Actual outcome] |
| 2. React form/UI | [Fill in what you actually asked] | [Fill in tests/review you performed] | [Actual outcome] |
| 3. Validation and errors | [Fill in what you actually asked] | [Fill in tests/review you performed] | [Actual outcome] |
| 4. Debugging | [Optional: actual prompt] | [How you verified the fix] | [Actual outcome] |
| 5. README/testing | [Optional: actual prompt] | [What you checked] | [Actual outcome] |

## Screenshots

### Login Page
![Login Page](screenshots/signin.png)

### Signup Page
![Signup Page](screenshots/createacc.png)

### Dashboard
![Dashboard](screenshots/overview.png)

### Add Application
![Add Application](screenshots/add%20application.png)

### Edit Application
![Edit Application](screenshots/edit.png)

## Known limitations
- JWT is stored in browser localStorage for this assessment build. For a production deployment, consider secure, HTTP-only cookies and a stronger session strategy.
- No password reset, email verification, pagination or automated test suite is included.
- Dashboard counts reflect the currently loaded/filtered list; clear filters to view all application totals.
- The API uses a single-origin CORS setting configured through `CLIENT_URL`.

## Security notes
Never commit `.env` files or real credentials. Use a unique, high-entropy JWT secret. Validate all user input and review dependencies before deployment.
