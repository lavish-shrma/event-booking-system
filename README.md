# Mini Event Management System

A backend API project built with Node.js, Express.js, and MySQL using mysql2 (promise support).

## Prerequisites

- Node.js 18 or newer
- MySQL 8.0 or newer

## Setup

1. Clone the repository and navigate into the project folder:
   ```bash
   cd event-booking-system
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your environment file from the example:
   ```bash
   copy .env.example .env
   ```
4. Update `.env` with your MySQL credentials and database details.
5. Import the schema into MySQL:
   ```bash
   mysql -u <your_user> -p < schema.sql
   ```
   In PowerShell, use this equivalent command instead:
   ```powershell
   Get-Content .\schema.sql | mysql -u <your_user> -p
   ```
6. Start the server:
   ```bash
   npm start
   ```

## API Base URL

- `http://localhost:3000`

## Swagger UI

- `http://localhost:3000/api-docs`

## Endpoints

- `GET /events`
- `POST /events`
- `POST /bookings`
- `GET /users/:id/bookings`
- `POST /events/:id/attendance`
