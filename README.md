# SplitEasy – Expense Splitting Application

## Project Overview

SplitEasy is a full-stack expense splitting application designed to help users manage shared expenses, calculate individual balances and simplify settlements among group members.

## Features

- User authentication using JWT
- User registration API
- Group creation and management
- Add registered members to groups
- Expense creation and management
- Equal expense splitting
- Automatic balance calculation
- Suggested settlements
- Interactive dashboard
- Secure logout functionality

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML and CSS
- Axios

### Backend
- Python
- Django
- Django REST Framework
- Simple JWT

### Database and Tools
- SQLite (local development)
- Postman
- Git and GitHub
- Visual Studio Code

## Local Installation

### Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies and start the backend:

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend Setup

Open another terminal in the project root:

```bash
npm install
npm run dev
```

Open the local URL displayed by Vite.

Users can register through the registration API and log in through the frontend.

## Project Status

- Core frontend and backend development completed
- REST API integration completed
- Core functionality tested locally
- Frontend production build successful
- Live deployment pending

## Security

Local databases, environment files and virtual environments are excluded from version control. Production deployment requires a private Django secret key and appropriate production settings.

## Developer

Gnana Saraswathi Undeti

## Project Purpose

Developed as a full-stack internship project to demonstrate practical skills in frontend development, backend development, REST APIs, authentication and database management.