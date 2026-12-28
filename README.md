# Event Management and Ticket Booking System

## Project Overview

The **Event Management and Ticket Booking System** is a full-stack web application designed to manage events and allow users to book tickets online.

The system provides features for users to explore events, register, log in, book tickets and view booking history. Administrators can manage events, users and bookings.

This project is being developed as part of the **Wipro TalentNext Hands-on Lab Exercises**.

## Objectives

- Develop a full-stack web application.
- Implement RESTful APIs using Spring Boot.
- Connect the application with MySQL.
- Develop an interactive frontend using React JS and Angular.
- Implement authentication and authorization using JWT.
- Understand and implement microservices architecture.
- Integrate Apache Kafka for event-driven communication.
- Perform testing using JUnit, Mockito and Postman.
- Maintain source code using Git and GitHub.

## Technologies Used

| Technology | Purpose |
|---|---|
| Java | Backend programming |
| Spring Boot | Backend development |
| Spring Data JPA | Database operations |
| MySQL | Database |
| React JS | Frontend development |
| Angular | Frontend development practice |
| TypeScript | Programming language |
| HTML, CSS, JavaScript | Web development |
| REST API | Client-server communication |
| Spring Security | Application security |
| JWT | Authentication |
| Apache Kafka | Event-driven communication |
| Eureka Server | Service discovery |
| Spring Cloud Gateway | API Gateway |
| Resilience4J | Circuit breaker |
| Postman | API testing |
| JUnit and Mockito | Backend testing |
| Swagger / OpenAPI | API documentation |
| Git and GitHub | Version control |

---

# Project Modules

1. User Registration and Login
2. Event Management
3. Event Search and Details
4. Ticket Booking
5. Booking History
6. Payment Management
7. Admin Dashboard
8. Notification Management

---

# WIPRO TALENTNEXT – HANDS-ON LAB EXERCISES

## 1. Backend Development – Spring Boot

### Spring REST API Fundamentals

- [ ] Create a Spring Boot project.
- [ ] Create an Event class.
- [ ] Add eventId, eventName, eventType, eventDate, location and ticketPrice.
- [ ] Create EventController.
- [ ] Implement GET all events API.
- [ ] Implement GET event by ID API.
- [ ] Implement POST event API.
- [ ] Implement PUT event API.
- [ ] Implement DELETE event API.
- [ ] Test all REST APIs using Postman.
- [ ] Perform CRUD operations.

### Spring Data JPA and Database Connectivity

- [ ] Create MySQL database.
- [ ] Configure application.properties.
- [ ] Connect Spring Boot with MySQL.
- [ ] Create Event Entity.
- [ ] Create EventRepository extending JpaRepository.
- [ ] Implement save().
- [ ] Implement findAll().
- [ ] Implement findById().
- [ ] Implement deleteById().
- [ ] Create custom repository methods.
- [ ] Implement findByEventType().
- [ ] Implement findByEventName().
- [ ] Implement findByTicketPriceGreaterThan().
- [ ] Verify records in MySQL.

### Spring Data JPA Advanced Operations

- [ ] Implement pagination.
- [ ] Implement sorting by event name.
- [ ] Implement sorting by ticket price.
- [ ] Retrieve events by category.
- [ ] Implement One-to-One relationship between User and Profile.
- [ ] Implement One-to-Many relationship between Event and Bookings.
- [ ] Implement Many-to-Many relationship between Events and Categories.
- [ ] Implement custom JPQL queries.

### Exception Handling and REST API Validation

- [ ] Create EventNotFoundException.
- [ ] Create DuplicateEventException.
- [ ] Create InvalidBookingException.
- [ ] Implement global exception handling.
- [ ] Use @ControllerAdvice.
- [ ] Use @ExceptionHandler.
- [ ] Validate event name.
- [ ] Validate email.
- [ ] Validate ticket price.
- [ ] Use @Valid and validation annotations.

### Spring Testing and Mocking

- [ ] Write JUnit test cases for EventService.
- [ ] Test event creation.
- [ ] Test event retrieval.
- [ ] Test event not found.
- [ ] Test event deletion.
- [ ] Implement Mockito.
- [ ] Use @Mock.
- [ ] Use @InjectMocks.
- [ ] Use when().
- [ ] Use thenReturn().
- [ ] Use verify().
- [ ] Write integration tests using MockMvc.

### API Documentation using OpenAPI

- [ ] Integrate Springdoc OpenAPI.
- [ ] Document GET APIs.
- [ ] Document POST APIs.
- [ ] Document PUT APIs.
- [ ] Document DELETE APIs.
- [ ] Add API descriptions.
- [ ] Add request parameters.
- [ ] Add response codes and schemas.
- [ ] Configure Swagger UI.
- [ ] Execute APIs through Swagger UI.

### Introduction to Microservices

- [ ] Develop a monolithic Event Management application.
- [ ] Create User Module.
- [ ] Create Event Module.
- [ ] Create Booking Module.
- [ ] Create Payment Module.
- [ ] Identify dependencies between modules.
- [ ] Draw monolithic architecture.
- [ ] Understand monolithic and microservices architectures.

### Convert Monolith into Microservices

- [ ] Create User Service.
- [ ] Create Event Service.
- [ ] Create Booking Service.
- [ ] Create Payment Service.
- [ ] Create independent Spring Boot applications.
- [ ] Create separate REST controllers.
- [ ] Create separate service classes.
- [ ] Configure separate databases or schemas.
- [ ] Test services independently using Postman.

### Netflix OSS and Spring Cloud

- [ ] Create Eureka Discovery Server.
- [ ] Register User Service with Eureka.
- [ ] Register Event Service with Eureka.
- [ ] Register Booking Service with Eureka.
- [ ] Register Payment Service with Eureka.
- [ ] Verify registered services using Eureka Dashboard.
- [ ] Implement service communication using Spring Cloud LoadBalancer.
- [ ] Implement OpenFeign.

### Spring Cloud Gateway

- [ ] Create API Gateway application.
- [ ] Configure User Service routing.
- [ ] Configure Event Service routing.
- [ ] Configure Booking Service routing.
- [ ] Configure Payment Service routing.
- [ ] Send requests through API Gateway.
- [ ] Test service discovery-based routing.
- [ ] Compare direct service access with Gateway access.

### Circuit Breaker using Resilience4J

- [ ] Integrate Resilience4J.
- [ ] Configure circuit breaker.
- [ ] Configure failure threshold.
- [ ] Configure wait duration.
- [ ] Implement fallback methods.
- [ ] Simulate service failure.
- [ ] Verify fallback response.
- [ ] Observe CLOSED state.
- [ ] Observe OPEN state.
- [ ] Observe HALF_OPEN state.

### Event-Driven Microservices using Apache Kafka

- [ ] Set up Kafka.
- [ ] Start Kafka broker.
- [ ] Create Kafka topic named booking-events.
- [ ] Create Kafka Producer.
- [ ] Publish ticket booking events.
- [ ] Create Kafka Consumer.
- [ ] Receive and display booking events.
- [ ] Integrate Kafka with Booking Service.
- [ ] Integrate Kafka with Notification Service.

### GenAI and Backend Evaluation

- [ ] Generate REST API test cases using GenAI.
- [ ] Use GenAI to understand Spring Boot exceptions.
- [ ] Generate sample SQL queries.
- [ ] Verify SQL query correctness.
- [ ] Review service classes using GenAI.
- [ ] Identify code improvements using GenAI.
- [ ] Complete backend mini-project.

---

## 2. Frontend Development – React JS

### Introduction to React and Project Setup

- [ ] Install Node.js and npm.
- [ ] Create React application using Vite.
- [ ] Understand package.json.
- [ ] Understand src folder.
- [ ] Understand public folder.
- [ ] Understand App.jsx.
- [ ] Understand main.jsx.
- [ ] Create Welcome component.

### React Components and JSX

- [ ] Create Header component.
- [ ] Create Footer component.
- [ ] Create EventList component.
- [ ] Create EventDetails component.
- [ ] Display components inside App.jsx.
- [ ] Create reusable EventCard component.
- [ ] Display multiple events using component composition.

### React Props and State

- [ ] Create EventCard using props.
- [ ] Pass Event ID.
- [ ] Pass Event Name.
- [ ] Pass Event Location.
- [ ] Pass Ticket Price.
- [ ] Create counter application using useState.
- [ ] Create ticket quantity calculator.
- [ ] Calculate total ticket price.
- [ ] Implement event search using state.

### React Events, Refs and Lifecycle

- [ ] Implement onClick.
- [ ] Implement onChange.
- [ ] Implement onSubmit.
- [ ] Use useRef to focus input fields.
- [ ] Read input values using useRef.
- [ ] Access DOM elements.
- [ ] Understand componentDidMount().
- [ ] Understand componentDidUpdate().
- [ ] Understand componentWillUnmount().
- [ ] Implement equivalent functionality using useEffect.

### Composable Components and Form Handling

- [ ] Create Event Registration Form.
- [ ] Add Event Name field.
- [ ] Add Event Date field.
- [ ] Add Location field.
- [ ] Add User Name field.
- [ ] Add Email field.
- [ ] Implement controlled components.
- [ ] Implement uncontrolled components.
- [ ] Add required field validation.
- [ ] Add email validation.
- [ ] Display submitted details.

### Higher Order Components and Render Props

- [ ] Create Higher Order Component named withLogger.
- [ ] Use withLogger with EventList.
- [ ] Use withLogger with BookingList.
- [ ] Create render props example.
- [ ] Compare normal components, HOCs and render props.

### Context API and React Router

- [ ] Create Home page.
- [ ] Create Events page.
- [ ] Create Bookings page.
- [ ] Create About page.
- [ ] Implement React Router.
- [ ] Implement Context API.
- [ ] Create authentication context.
- [ ] Implement protected routes.
- [ ] Create user dashboard.

### Routing Transitions and NodeJS

- [ ] Implement nested routing.
- [ ] Implement dynamic routing using event ID.
- [ ] Implement navigation between pages.
- [ ] Create basic Node.js server using HTTP module.
- [ ] Understand Node modules.
- [ ] Understand npm.
- [ ] Understand Buffers.
- [ ] Understand Streams.
- [ ] Understand File System.
- [ ] Create Node.js server returning event information in JSON.

### ReactJS Evaluation and Backend Integration

- [ ] Connect React frontend with Spring Boot REST APIs.
- [ ] Use fetch or Axios.
- [ ] Implement Event Registration.
- [ ] Implement Event List.
- [ ] Implement Event Update.
- [ ] Implement Event Delete.
- [ ] Implement Event Search.
- [ ] Implement Ticket Booking.
- [ ] Display loading messages.
- [ ] Display error messages.
- [ ] Complete React Event Management mini-project.

---

## 3. TypeScript and Angular

### TypeScript Fundamentals

- [ ] Install TypeScript.
- [ ] Practise variables.
- [ ] Practise data types.
- [ ] Practise arrays.
- [ ] Practise functions.
- [ ] Practise loops.
- [ ] Practise conditions.
- [ ] Create Event class.
- [ ] Implement constructors and methods.
- [ ] Implement inheritance.
- [ ] Implement interfaces.
- [ ] Create an array of Event objects.

### Angular Overview and Angular CLI

- [ ] Install Node.js.
- [ ] Install Angular CLI.
- [ ] Create Angular application.
- [ ] Understand src folder.
- [ ] Understand app folder.
- [ ] Understand assets.
- [ ] Understand angular.json.
- [ ] Understand package.json.
- [ ] Understand main.ts.
- [ ] Create Header component.
- [ ] Create Footer component.
- [ ] Create Home component.
- [ ] Create Event component.

### Angular Components and Data Binding

- [ ] Create EventComponent.
- [ ] Implement interpolation.
- [ ] Implement property binding.
- [ ] Implement event binding.
- [ ] Implement two-way binding using ngModel.
- [ ] Create Event Profile page.

### Angular Directives and Pipes

- [ ] Implement @if.
- [ ] Implement @for.
- [ ] Implement @switch.
- [ ] Understand *ngIf.
- [ ] Understand *ngFor.
- [ ] Understand *ngSwitch.
- [ ] Implement ngClass.
- [ ] Implement ngStyle.
- [ ] Implement UpperCasePipe.
- [ ] Implement LowerCasePipe.
- [ ] Implement DatePipe.
- [ ] Implement CurrencyPipe.
- [ ] Implement DecimalPipe.
- [ ] Create Event List with category filtering.

### Nested Components and Component Communication

- [ ] Create ParentComponent.
- [ ] Create ChildComponent.
- [ ] Pass event information using @Input.
- [ ] Send selected event information using @Output.
- [ ] Understand EventEmitter.
- [ ] Create reusable EventCard component.
- [ ] Display multiple event cards.

### Angular Lifecycle Methods

- [ ] Understand ngOnChanges().
- [ ] Understand ngOnInit().
- [ ] Understand ngDoCheck().
- [ ] Understand ngAfterContentInit().
- [ ] Understand ngAfterContentChecked().
- [ ] Understand ngAfterViewInit().
- [ ] Understand ngAfterViewChecked().
- [ ] Understand ngOnDestroy().
- [ ] Implement ngOnInit() to load events.
- [ ] Implement ngOnChanges().
- [ ] Implement ngOnDestroy().
- [ ] Observe lifecycle execution using console.log().

### Angular Services and Dependency Injection

- [ ] Create EventService.
- [ ] Move event data into EventService.
- [ ] Inject EventService into EventComponent.
- [ ] Implement getEvents().
- [ ] Implement getEventById().
- [ ] Implement addEvent().
- [ ] Implement updateEvent().
- [ ] Implement deleteEvent().
- [ ] Understand Dependency Injection.

### Angular Routing and REST API Integration

- [ ] Create /home route.
- [ ] Create /events route.
- [ ] Create /events/:id route.
- [ ] Create /add-event route.
- [ ] Implement RouterLink.
- [ ] Implement RouterOutlet.
- [ ] Implement dynamic routing.
- [ ] Use HttpClient to connect Angular with Spring Boot.
- [ ] Display event records from MySQL.
- [ ] Implement loading and error handling.

### Angular Forms

- [ ] Create Event Registration Form.
- [ ] Implement Template-Driven Forms.
- [ ] Implement Reactive Forms.
- [ ] Add Required validation.
- [ ] Add MinLength validation.
- [ ] Add Email validation.
- [ ] Add Pattern validation.
- [ ] Add Min and Max validation.
- [ ] Display validation messages.
- [ ] Submit form data to Spring Boot REST API.

### Angular Material and Evaluation

- [ ] Install Angular Material.
- [ ] Implement MatToolbar.
- [ ] Implement MatSidenav.
- [ ] Implement MatTable.
- [ ] Implement MatPaginator.
- [ ] Implement MatSort.
- [ ] Implement MatFormField.
- [ ] Implement MatInput.
- [ ] Implement MatButton.
- [ ] Implement MatDialog.
- [ ] Develop Event Management Dashboard.
- [ ] Integrate CRUD REST APIs.
- [ ] Complete Angular mini-project.

---

# 4. CAPSTONE PROJECT – END-TO-END FULL STACK APPLICATION

### Capstone Project Setup and Architecture

- [ ] Select Event Management and Ticket Booking System.
- [ ] Prepare system architecture.
- [ ] Identify frontend modules.
- [ ] Identify backend microservices.
- [ ] Design database tables.
- [ ] Identify REST API endpoints.
- [ ] Identify Kafka events.
- [ ] Create GitHub repository.
- [ ] Create separate frontend and backend folders.

### Suggested Project Structure

```text
Event-Management-Ticket-Booking/
│
├── frontend/
│
├── user-service/
│
├── event-service/
│
├── booking-service/
│
├── payment-service/
│
├── api-gateway/
│
├── eureka-server/
│
├── database/
│
├── documentation/
│
├── screenshots/
│
└── README.md
```

### Backend Microservices Development

- [ ] Develop User Registration Service.
- [ ] Develop Event Management Service.
- [ ] Develop Ticket Booking Service.
- [ ] Develop Payment Service.
- [ ] Implement Spring Data JPA.
- [ ] Configure MySQL.
- [ ] Implement REST APIs.
- [ ] Test APIs using Postman.

### Microservices Communication and Security

- [ ] Register services with Eureka.
- [ ] Configure Spring Cloud Gateway.
- [ ] Implement communication between microservices.
- [ ] Implement Spring Security.
- [ ] Implement JWT authentication.
- [ ] Implement role-based authorization.
- [ ] Create Admin role.
- [ ] Create Organizer role.
- [ ] Create User role.
- [ ] Test authorized and unauthorized requests.

### Frontend Development using React or Angular

- [ ] Create Login Page.
- [ ] Create User Registration Page.
- [ ] Create Event Listing Page.
- [ ] Create Event Details Page.
- [ ] Create Ticket Booking Page.
- [ ] Create User Dashboard.
- [ ] Create Admin Dashboard.
- [ ] Create Booking History Page.
- [ ] Integrate frontend with backend REST APIs.
- [ ] Store and send JWT tokens securely using an appropriate authentication approach.

### Kafka Integration and Advanced Features

- [ ] Integrate Kafka Producer and Consumer.
- [ ] Publish ticket booking events.
- [ ] Consume events in another microservice.
- [ ] Implement notification functionality.
- [ ] Implement Resilience4J Circuit Breaker.
- [ ] Test application when one microservice is unavailable.

### Testing, Debugging and GenAI

- [ ] Write JUnit test cases.
- [ ] Write Mockito test cases.
- [ ] Test frontend forms and validation.
- [ ] Test all REST APIs.
- [ ] Debug frontend and backend integration errors.
- [ ] Use GenAI for code explanation.
- [ ] Use GenAI for debugging suggestions.
- [ ] Generate test cases using GenAI.
- [ ] Generate API documentation.
- [ ] Perform code reviews.

### Final Capstone Demonstration and Evaluation

- [ ] Project Introduction.
- [ ] Problem Statement.
- [ ] Architecture Diagram.
- [ ] Database Design.
- [ ] Frontend Application.
- [ ] Backend REST APIs.
- [ ] Microservices Communication.
- [ ] JWT Authentication.
- [ ] Kafka Integration.
- [ ] Circuit Breaker.
- [ ] GitHub Repository.
- [ ] Testing and Documentation.

---

# 5. Daily Lab Submission Checklist

For every practical exercise:

- [ ] Complete the program implementation.
- [ ] Run the application successfully.
- [ ] Capture output screenshots.
- [ ] Write a README.md explanation for the practical.
- [ ] Upload source code to GitHub.
- [ ] Test the functionality.
- [ ] Understand the code for lab evaluation.

## Daily Evaluation Criteria

| Evaluation Criteria | Marks |
|---|---:|
| Program Implementation | 4 |
| Successful Execution | 2 |
| Output and Screenshots | 1 |
| Understanding and Explanation | 2 |
| GitHub Submission | 1 |
| **Total** | **10** |

---

# 6. Final Project Deliverables

- [ ] Complete source code.
- [ ] GitHub repository URL.
- [ ] Database SQL scripts.
- [ ] Postman collection.
- [ ] Architecture diagram.
- [ ] Project documentation.
- [ ] Screenshots.
- [ ] Demonstration video or live demonstration.

---

## Learning Outcome

Through this project and Wipro TalentNext lab exercises, I aim to gain practical experience in Java Full Stack Development, Spring Boot, REST APIs, React JS, Angular, MySQL, Microservices, Kafka, Application Security, Testing and Deployment.

## Author

**Name:** Yalakala Sai Praveen

**Project:** Event Management and Ticket Booking System

**Training:** Wipro TalentNext

**Repository:** Event-Management-Ticket-Booking

---

*This repository contains my hands-on practice programs, assignments, source code, screenshots and capstone project developed during Wipro TalentNext training.*
