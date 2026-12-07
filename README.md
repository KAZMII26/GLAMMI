# GLAMMI – Your Digital Wardrobe

## 1. Project Description

GLAMMI is a digital wardrobe and outfit-planning web application designed to help users organize their clothing, explore different outfit combinations, and plan their everyday looks.

The application provides a stylish and user-friendly interface where users can manage their wardrobe, save outfit ideas, and explore their personal style.

## 2. Features

- **User Registration and Login:** Provides user authentication functionality.
- **Style DNA:** Allows users to record personal style preferences.
- **Digital Wardrobe:** Helps organize clothing items into different categories.
- **Match Outfit:** Allows users to explore different clothing combinations.
- **Saved Outfits:** Allows users to save their favourite outfit combinations.
- **Outfit Planner:** Helps users organize their everyday outfit plans.
- **Favourites:** Keeps selected outfit ideas easily accessible.

## 3. Technologies Used

### Frontend
- HTML5 – Structures the web pages.
- CSS3 – Provides styling, layouts and visual design.
- JavaScript – Handles interactive functionality and user interactions.

### Backend
- Node.js – Provides the backend runtime environment.
- Express.js – Handles backend routes and API requests.

### Database
- MySQL – Stores user information.
- mysql2 – Connects the Node.js application to MySQL.

### Additional Libraries
- bcryptjs – Hashes passwords for security.
- dotenv – Manages environment variables.
- cors – Enables communication between the frontend and backend.

## 4. Project Structure

```text
GLAMMI/
│
├── backend/
│   ├── db.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── index.html
├── style.css
├── script.js
├── .gitignore
└── README.md
```

## 5. Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:
- Node.js
- MySQL
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/KAZMI1126/GLAMMI.git
```

### Step 2: Open the Project

Open the downloaded GLAMMI folder in Visual Studio Code.

### Step 3: Install Backend Dependencies

Open the terminal and navigate to the backend folder:

```bash
cd backend
```

Install the required packages:

```bash
npm install
```

### Step 4: Configure the Database

Open MySQL and create the project database:

```sql
CREATE DATABASE glammi_db;
```

Create a `.env` file inside the backend folder and configure your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=kazmipcps4922
DB_NAME=glammi_db
```

### Step 5: Start the Backend Server

Inside the backend folder, run:

```bash
node server.js
```

The backend server runs on:

```text
http://localhost:3000
```

### Step 6: Run the Frontend

Open the project using Visual Studio Code and launch `index.html` with the Live Server extension.

The GLAMMI application will open in your browser.

## 6. Data Storage

GLAMMI uses MySQL through its Node.js backend for database-backed user registration.

Browser localStorage is also used for frontend user and application data, including wardrobe and outfit-related information.

## 7. Project Objective

The main objective of GLAMMI is to make everyday outfit planning easier, more organized and enjoyable by providing users with a digital space to manage their wardrobe and explore their personal style.

---

**Project Name:** GLAMMI  
**Project Type:** Web Development Project  
**Repository:** https://github.com/KAZMI1126/GLAMMI