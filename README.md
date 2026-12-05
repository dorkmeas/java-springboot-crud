# Student Information CRUD

A small Student Information CRUD application built on the original Spring Boot project structure. It uses Java 25, Spring Boot 4.2.0, Spring MVC, Spring Data JPA, PostgreSQL, and a responsive vanilla HTML/CSS/JavaScript interface.

## Features

- Create, list, view, update, and delete students
- Search student records in the browser
- Validate required fields, email format, and year level (1–8)
- Prevent duplicate student codes and email addresses
- Store all records in one PostgreSQL table: `students`
- Responsive interface for desktop, tablet, and mobile

## Requirements

- JDK 25
- Docker Desktop (recommended for PostgreSQL), or a local PostgreSQL server

## Run PostgreSQL

From the project root:

```powershell
docker compose up -d postgres
```

The container creates this database:

| Setting | Value |
|---|---|
| Database | `crud_app` |
| Username | `postgres` |
| Password | `postgres` |
| Port | `5432` |

The database settings can be overridden with `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` environment variables. `.env.example` documents the local defaults; copy it to `.env` if you want to keep your own values for reference and configure those variables in your shell or IDE.

## Run the application

Windows PowerShell:

```powershell
.\gradlew.bat bootRun
```

Linux/macOS:

```bash
chmod +x gradlew
./gradlew bootRun
```

Open <http://localhost:8080>.

Hibernate creates or updates the `students` table automatically on startup. No other application tables are created by this project.

## Student fields

| Field | Type | Rules |
|---|---|---|
| `id` | BIGINT | Primary key, generated |
| `student_code` | VARCHAR(30) | Required, unique |
| `full_name` | VARCHAR(120) | Required |
| `email` | VARCHAR(150) | Required, valid email, unique |
| `gender` | VARCHAR(20) | Required |
| `major` | VARCHAR(100) | Required |
| `year_level` | INTEGER | Required, 1–8 |
| `created_at` | TIMESTAMP | Generated on insert |
| `updated_at` | TIMESTAMP | Updated on change |

## REST API

Base URL: `/api/students`

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/api/students` | List all students | 200 |
| GET | `/api/students/{id}` | Get one student | 200 |
| POST | `/api/students` | Create a student | 201 |
| PUT | `/api/students/{id}` | Update a student | 200 |
| DELETE | `/api/students/{id}` | Delete a student | 204 |

Example request body:

```json
{
  "studentCode": "STU-001",
  "fullName": "Dara Sok",
  "email": "dara@example.com",
  "gender": "Male",
  "major": "Computer Science",
  "yearLevel": 3
}
```

Validation errors return HTTP 400, missing students return HTTP 404, and duplicate student codes or emails return HTTP 409.

## Test

```powershell
.\gradlew.bat test
```

Tests use an in-memory H2 database and do not require the PostgreSQL container.
