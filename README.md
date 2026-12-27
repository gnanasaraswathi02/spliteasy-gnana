
# SplitEasy – Expense Splitting Application

## Project Overview

SplitEasy is a full-stack expense splitting application designed to manage shared expenses, calculate individual balances and simplify settlements among participants.

The application uses a React frontend, Express.js backend and MongoDB Atlas database to provide persistent expense management.

## Features

- Interactive dashboard
- Add and delete people
- Duplicate person validation
- Add, edit and delete expenses
- Automatic equal expense splitting
- Individual balance calculation
- Suggested settlements
- Automatic deletion of expenses associated with a deleted person
- Date-based expense sorting
- Persistent database storage
- Loading states and error handling
- REST API integration

## Technologies Used

### Frontend

- React.js
- Vite
- JavaScript
- HTML and CSS
- Axios

### Backend

- Node.js
- Express.js
- Mongoose
- CORS
- dotenv

### Database and Development Tools

- MongoDB Atlas
- Postman
- Git and GitHub
- Visual Studio Code

## Project Structure

```
spliteasy/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── models/
│   │   ├── Person.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── people.js
│   │   └── expenses.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## REST API Endpoints

### People APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/people | Retrieve all people |
| POST | /api/people | Add a new person |
| DELETE | /api/people/:id | Delete a person and associated expenses |

### Expense APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/expenses | Retrieve all expenses, newest first |
| POST | /api/expenses | Create an expense |
| PUT | /api/expenses/:id | Update an expense |
| DELETE | /api/expenses/:id | Delete an expense |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Check server and database status |

## API Request Examples

### Add Person

POST /api/people

```json
{
  "name": "Priya"
}
```

### Add Expense

POST /api/expenses

```json
{
  "description": "Dinner",
  "amount": 1000,
  "paidBy": "Priya"
}
```

## Input Validation

- Person names cannot be empty.
- Duplicate person names are rejected.
- Expense descriptions cannot be empty.
- Expense amounts must be positive numbers.
- The person paying an expense must exist.
- Invalid requests return appropriate error responses.
- Requests for nonexistent records return a 404 response.

## Local Installation

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account and connection string
- Git

### Clone the Repository

```bash
git clone -b week-2 https://github.com/gnanasaraswathi02/spliteasy-gnana.git
cd spliteasy-gnana
```

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server directory using `.env.example` as a reference.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Replace the placeholder with your own MongoDB connection string and configure MongoDB Atlas network access.

Start the backend:

```bash
npm run dev
```

Backend URL:

```
http://127.0.0.1:5000
```

### Frontend Setup

Open another terminal in the project root.

```bash
cd client
npm install
npm run dev
```

Frontend URL:

```
http://localhost:5173
```

Open the URL displayed by Vite if the port is different.

### Production Build

```bash
cd client
npm run build
```

The production files are generated inside the `client/dist` directory.

## Expense Splitting Logic

SplitEasy calculates the total expenses and divides the amount equally among all current participants.

Individual balance is calculated using:

```
Individual Balance = Amount Paid - Equal Share
```

- Positive balance: The person should receive money.
- Negative balance: The person should pay money.
- Zero balance: The person is fully settled.

The application generates suggested settlements between people who owe money and people who should receive money.

## Testing

All seven core REST API endpoints were tested using Postman.

| Test Case | Status |
|---|---|
| MongoDB connection | Passed |
| Retrieve people | Passed |
| Add person | Passed |
| Duplicate person validation | Passed |
| Delete person | Passed |
| Retrieve expenses | Passed |
| Add expense | Passed |
| Edit expense | Passed |
| Delete expense | Passed |
| Invalid expense validation | Passed |
| Cascade deletion | Passed |
| Frontend API integration | Passed |
| Balance calculation | Passed |
| Suggested settlements | Passed |
| Data persistence after refresh | Passed |
| Frontend error handling | Passed |
| Production build | Passed |

## Internship Progress

### Week 1

- Developed the initial expense splitting application.
- Implemented React frontend and Django REST Framework backend.
- Implemented JWT authentication and group management.
- Integrated REST APIs with the frontend.
- Tested core functionality.

### Week 2

- Implemented an Express.js backend.
- Integrated MongoDB Atlas for persistent storage.
- Created Person and Expense database models.
- Developed seven core REST API endpoints.
- Implemented input validation and cascade deletion.
- Tested backend APIs using Postman.
- Integrated React frontend with the Express.js backend.
- Implemented expense editing and deletion.
- Verified balance calculations and suggested settlements.
- Verified data persistence and frontend error handling.
- Successfully generated the frontend production build.

## Security

- Environment variables are stored in a private `.env` file.
- Actual database credentials are excluded from version control.
- `.env.example` provides a safe configuration template.
- Dependencies and generated build files are excluded using `.gitignore`.

The Week 2 implementation is intended for local development and demonstration. Authentication and authorization would be required before exposing the backend publicly for production use.

## Future Enhancements

- User authentication and authorization
- Multiple expense groups
- Custom expense splitting
- Expense categories
- Payment tracking
- Expense reports and analytics
- Production deployment

## Developer

**Gnana Saraswathi Undeti**

## Project Purpose

Developed as a full-stack software development internship project to demonstrate practical skills in React, Node.js, Express.js, MongoDB, REST API development, database management, testing and frontend-backend integration.
