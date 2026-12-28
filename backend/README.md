# Student Management System - Spring Boot Backend

## Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8.0+

## Setup
1. Install Java and Maven, then set `JAVA_HOME` and `MAVEN_HOME`.
2. Install MySQL and create the database:
   ```bash
   mysql -u root -p < backend/src/main/resources/schema.sql
   ```
3. Update `backend/src/main/resources/application.properties` with your MySQL username/password.

## Build & Run
```bash
cd backend
mvn clean install
mvn spring-boot:run
# or: java -jar target/student-management-backend-1.0.0.jar
```

The API will be available at `http://localhost:8080/api/students`.

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/students | List all students |
| GET | /api/students/{id} | Get student by ID |
| POST | /api/students | Create a student |
| PUT | /api/students/{id} | Update a student |
| DELETE | /api/students/{id} | Delete a student |

## Testing with Postman
1. Import the collection or create requests manually.
2. Base URL: `http://localhost:8080/api/students`
3. For POST/PUT, set body to raw JSON, e.g.:
   ```json
   {
     "name": "Alice Johnson",
     "email": "alice@example.com",
     "age": 20,
     "course": "Computer Science"
   }
   ```
4. Send the request and verify the response status and body.
