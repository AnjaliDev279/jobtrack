# Job Tracker

A full-stack job application tracking system built with Spring Boot and React.

## Tech Stack

**Backend**

- Java 24, Spring Boot 3.5.3
- Spring Security + JWT authentication
- Spring Data JPA + PostgreSQL
- Maven

**Frontend**

- React 18, TypeScript
- Vite
- Tailwind CSS
- Axios, React Hook Form, Zod, Recharts

## Prerequisites

- Java 24+
- Maven 3.9+
- Node.js 18+
- PostgreSQL 14+

## Getting Started

### 1. Database

Start PostgreSQL and create the database:

```sql
CREATE DATABASE jobtracker;
```

Or use Docker:

```bash
docker run -d --name jobtracker-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=jobtracker \
  -p 5432:5432 postgres:17
```

### 2. Backend

```bash
cd job-tracker-backend
mvn spring-boot:run
```

The API will start on **http://localhost:8080**.

Environment variables (set these in your local environment or `.env` file):

| Variable          | Default                       | Description            |
| ----------------- | ----------------------------- | ---------------------- |
| `DB_HOST`         | `localhost`                   | PostgreSQL host        |
| `DB_NAME`         | `jobtracker`                  | Database name          |
| `DB_USER`         | `postgres`                    | Database username      |
| `DB_PASSWORD`     | `<set-locally>`               | Database password      |
| `JWT_SECRET`      | `<set-locally-base64-secret>` | JWT signing secret     |
| `JWT_EXPIRATION`  | `86400000`                    | JWT expiry in ms (24h) |
| `ALLOWED_ORIGINS` | `http://localhost:5173`       | CORS allowed origins   |

### 3. Frontend

```bash
cd job-tracker-frontend
npm install
npm run dev
```

The app will open on **http://localhost:5173**.

## API Endpoints

### Auth

| Method | Path                 | Description       |
| ------ | -------------------- | ----------------- |
| POST   | `/api/auth/register` | Register new user |
| POST   | `/api/auth/login`    | Login, get JWT    |

### Applications

| Method | Path                     | Description                   |
| ------ | ------------------------ | ----------------------------- |
| GET    | `/api/applications`      | List applications (paginated) |
| POST   | `/api/applications`      | Create application            |
| GET    | `/api/applications/{id}` | Get application by ID         |
| PUT    | `/api/applications/{id}` | Update application            |
| DELETE | `/api/applications/{id}` | Delete application            |

## Running Tests

```bash
cd job-tracker-backend
mvn test
```

## Project Structure

```
job-tracker/
├── job-tracker-backend/      # Spring Boot REST API
│   └── src/
│       ├── main/java/com/jobtracker/
│       │   ├── controller/   # REST controllers
│       │   ├── service/      # Business logic
│       │   ├── repository/   # JPA repositories
│       │   ├── model/        # JPA entities
│       │   ├── dto/          # Request/response DTOs
│       │   ├── security/     # JWT filter, UserDetails
│       │   ├── config/       # Spring config beans
│       │   └── exception/    # Global exception handler
│       └── test/
└── job-tracker-frontend/     # React + Vite SPA
    └── src/
        ├── pages/            # Page components
        ├── components/       # Reusable UI components
        ├── api/              # Axios API calls
        ├── context/          # React context (auth)
        ├── routes/           # React Router setup
        └── types/            # TypeScript types
```

![alt text](signup.png)
![alt text](ViewApplication.png)
![alt text](application.png)
![alt text](dashboard.png) ![alt text](DropDown.png)
