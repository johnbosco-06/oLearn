# oLearn

A learning management system with three roles: students enrol in and work through courses, instructors publish course material, and admins see the whole system. Built by a 4-member team in a 14-day agile sprint, starting from an SRS and UML design.

**Stack:** Java 17 · Spring Boot 4 (Web MVC, Data JPA, Validation) · H2 · Gradle · HTML, CSS and JavaScript front end

## How enrolment works

Each enrolment is a small state machine (`EnrollmentState`):

```
INITIAL → ENROLLMENT_INITIATED → PROCESSING_PAYMENT → COURSE_UNLOCKED
        → LEARNING_IN_PROGRESS → COURSE_COMPLETED → FINAL_STATE
```

`EnrollmentService` owns the transitions: initiating an enrolment, unlocking the course after payment, then starting and completing it. Starting only works on an unlocked course, and completing only works on one in progress. `EnrollmentServiceTest` walks one enrolment through its lifecycle.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/courses` | List courses |
| `POST` | `/api/courses` | Create a course |
| `POST` | `/api/enrollments/initiate?studentId=&courseId=` | Start an enrolment |
| `POST` | `/api/enrollments/{enrollmentId}/pay` | Pay and unlock the course |
| `GET` | `/api/students/{studentId}/enrollments` | Student dashboard |
| `POST` | `/api/students/enrollments/{enrollmentId}/start` | Start learning |
| `POST` | `/api/students/enrollments/{enrollmentId}/complete` | Complete the course |
| `POST` | `/api/instructors/courses/{courseId}/materials` | Upload course material |
| `GET` | `/api/instructors/courses/{courseId}/materials` | List course material |
| `GET` | `/api/admin/students` | All students |
| `GET` | `/api/admin/instructors` | All instructors |
| `GET` | `/api/admin/analytics` | System analytics |

## Run it

```bash
./gradlew bootRun
```

Open http://localhost:8080 and sign in on the role-based demo login page (student portal, instructor dashboard or admin control center). On startup, `DataInitializer` seeds a sample student and the course "Advanced Java & Spring Boot".

The database is in-memory H2, so data resets on restart. To inspect it, open http://localhost:8080/h2-console with the JDBC URL `jdbc:h2:mem:olearndb` and user `sa`.

Run the tests with:

```bash
./gradlew test
```

## Project layout

```
src/main/java/com/johnbosco/olearn/
  controller/   REST endpoints for admin, courses, enrolments, instructors and students
  model/        JPA entities and the EnrollmentState enum
  repository/   Spring Data JPA repositories
  service/      Business rules (enrolment lifecycle, courses)
src/main/resources/static/
  login.html, app.html and assets/ — the front end
docs/architecture.txt — MVC architecture and implementation steps
```
