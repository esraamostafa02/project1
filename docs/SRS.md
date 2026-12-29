## Software Requirements Specification (SRS)

**Project Name:** OpenShelf – Online Library Management System  
**Document Version:** 0.1  
**Status:** Initial Draft

---

### 1. Introduction

#### 1.1 Purpose

The purpose of this Software Requirements Specification (SRS) document is to define the functional and non-functional requirements of the OpenShelf Online Library Management System.

This document describes the system's main features, user roles, expected behavior, and constraints. It serves as a reference for the development and testing teams.

#### 1.2 Project Scope

OpenShelf is a web-based library management system that allows users to browse books, search for specific books, view book details, submit borrowing requests, and reserve unavailable books.

The system also provides administrative functionality, allowing administrators to manage books, borrowing requests, reservations, and user accounts.

#### 1.3 Document Overview

This document includes the system overview, functional requirements, non-functional requirements, external interface requirements, system constraints, and pending decisions.

---

### 2. Overall Description

#### 2.1 Product Perspective

OpenShelf is a web-based application designed to simplify library operations and improve the interaction between users and administrators.

Users access the system through a web browser. The system provides different interfaces and permissions based on the user's role.

#### 2.2 Product Functions

The main functions of the system include:

- User registration and login.
- Automatic role assignment.
- Browsing and searching the book catalog.
- Viewing detailed book information.
- Submitting and cancelling borrowing requests.
- Reserving unavailable books.
- Managing borrowing requests and reservations.
- Managing book information.
- Managing user accounts.

#### 2.3 User Classes and Characteristics

**1. User**

Users can:
- Register and log in.
- Browse and search for books.
- View book details.
- Submit borrowing requests.
- View borrowing request statuses.
- Cancel pending borrowing requests.
- Reserve unavailable books.
- View and cancel their reservations.

**2. Administrator**

Administrators can:
- Log in using an administrator account.
- View and manage borrowing requests.
- Approve or reject borrowing requests.
- View and manage reservations.
- Approve, reject, or cancel reservations.
- Edit existing book information.
- Delete books.
- Manage user accounts.

#### 2.4 Operating Environment

The system is a web application accessed through a web browser on a computer or other supported device with an internet connection.

#### 2.5 Assumptions and Dependencies

- Users must have an account to access borrowing and reservation services.
- The system uses a backend service to process authentication and application operations.
- User roles are determined automatically based on the registered email format or predefined backend rules.
- The system depends on a database to store books, users, borrowing requests, and reservations.

---

### 3. System Features and Functional Requirements

#### 3.1 Landing Page

**FR-01: Display Landing Page**

The system shall provide a landing page that introduces OpenShelf and includes a Get Started option.

#### 3.2 User Authentication and Registration

**FR-02: User Login**

The system shall allow registered users to log in using their email address and password.

**FR-03: User Registration**

The system shall allow new users to create an account by providing the required registration information.

**FR-04: Automatic Role Assignment**

The system shall automatically determine the user's role based on predefined backend rules associated with the registered email address.

The registration interface shall not provide a manual User/Admin role selection option.

**FR-05: Role-Based Navigation**

After successful login, the system shall direct users to the appropriate interface according to their assigned role.

**FR-06: Login After Registration**

After successful registration, the system shall redirect the new user to the login page to sign in.

#### 3.3 Book Catalog and Search

**FR-07: Browse Book Catalog**

The system shall allow users to browse the available book catalog.

**FR-08: Search Books**

The system shall allow users to search for books using:
- Book title.
- Author name.
- Category.

**FR-09: View Book Details**

The system shall display a separate details page for each book, including:
- Book title.
- Author.
- Category.
- Book cover image.
- Description.
- Availability status.
- Number of available copies.

#### 3.4 Borrowing Management

**FR-10: Submit Borrowing Request**

The system shall allow users to submit a borrowing request for a book.

**FR-11: Borrowing Request Status**

The system shall maintain a status for each borrowing request. The possible statuses are:
- Pending.
- Approved.
- Rejected.
- Cancelled.

**FR-12: View Borrowing Requests**

The system shall allow administrators to view submitted borrowing requests.

**FR-13: Approve or Reject Borrowing Requests**

The system shall allow administrators to approve or reject borrowing requests.

**FR-14: Cancel Pending Borrowing Request**

The system shall allow users to cancel their own borrowing requests while the request status is Pending.

Once a borrowing request is Approved, the user shall not be able to cancel it through this function.

#### 3.5 Reservation Management

**FR-15: Reserve Unavailable Books**

The system shall allow users to submit a reservation for a book that is currently unavailable.

**FR-16: Reservation Status**

The system shall maintain a status for each reservation. The possible statuses are:
- Pending.
- Approved.
- Rejected.
- Cancelled.

**FR-17: View Reservations**

The system shall allow administrators to view all submitted reservations.

**FR-18: Approve or Reject Reservations**

The system shall allow administrators to approve or reject reservations.

**FR-19: Cancel Reservation**

The system shall allow users to cancel their own reservations.

**FR-20: Administrative Reservation Cancellation**

The system shall allow administrators to cancel reservations.

#### 3.6 Book Management

**FR-21: Edit Book Information**

The system shall allow administrators to edit existing book information.

**FR-22: Delete Books**

The system shall allow administrators to delete books from the catalog.

#### 3.7 User Account Management

**FR-23: Manage User Accounts**

The system shall provide administrators with functionality to manage user accounts according to the permissions implemented in the system.

---

### 4. Non-Functional Requirements

#### 4.1 Security

**NFR-01: Account Security**

The system shall protect user account credentials and prevent unauthorized access.

**NFR-02: Role-Based Access Control**

The system shall restrict access to administrative functions to authorized administrators. Regular users shall not be able to access administrator pages or operations.

**NFR-03: Backend Validation**

The system shall validate important user operations on the backend to prevent unauthorized or invalid requests.

#### 4.2 Usability

**NFR-04: User-Friendly Interface**

The system shall provide a clear and easy-to-use interface.

**NFR-05: Navigation**

The system shall provide consistent navigation between its main pages and features.

#### 4.3 Performance

**NFR-06: System Responsiveness**

The system should respond to user actions, including searching and submitting requests, within a reasonable time.

#### 4.4 Reliability and Data Consistency

**NFR-07: Data Consistency**

The system shall maintain consistent information about books, available copies, borrowing requests, and reservations.

**NFR-08: Request Status Accuracy**

The system shall display the correct and updated status of borrowing requests and reservations.

#### 4.5 Accessibility

**NFR-09: Web-Based Accessibility**

The system shall be accessible through supported web browsers without requiring a separate mobile application.

---

### 5. External Interface Requirements

#### 5.1 User Interface

The system shall provide interfaces for the following main functions:

- Landing Page.
- Login Page.
- Registration Page.
- Book Catalog Page.
- Book Details Page.
- Borrowing Request Interface.
- Reservation Interface.
- Administrator Dashboard.
- Book Management Interface.
- User Account Management Interface.

The final interface structure may depend on the implemented application design.

#### 5.2 Software Interfaces

The system shall communicate with its backend services to perform authentication, retrieve book information, submit borrowing requests, manage reservations, and perform administrative operations.

The backend shall communicate with the database to store and retrieve application data.

---

### 6. System Constraints

- The system is designed as a web-based application.
- Access to system features depends on the user's assigned role.
- Administrative permissions shall be controlled by the backend.
- Borrowing and reservation operations depend on the information stored in the database.
- The exact rules for assigning administrator accounts must be defined and agreed upon by the development team.

---

### 7. Pending Requirements and Decisions

The following requirements need further discussion and confirmation before the final version of the SRS is completed.

| ID | Pending Item | Status |
|---|---|---|
| P-01 | Whether administrators can add new books | Pending Confirmation |
| P-02 | Availability filtering in the book catalog | Pending Confirmation |
| P-03 | Alphabetical sorting of books | Pending Confirmation |
| P-04 | Borrowing duration | Pending Confirmation |
| P-05 | Return date rules and policies | Pending Confirmation |
| P-06 | Exact email format or rule used to identify administrators | Pending Confirmation |
| P-07 | Detailed administrator permissions for managing user accounts | Pending Confirmation |

---

### 8. Document Revision History

| Version | Date | Description |
|---|---|---|
| 0.1 | December 2026 | Initial draft of the Software Requirements Specification. |
