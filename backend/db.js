
const mysql = require("mysql2");
require("dotenv").config();

// Create connection with MySQL database
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: 3306
});

// Check database connection
db.connect((error) => {

    if (error) {
        console.log("MySQL connection failed!");
        console.log(error.message);
        return;
    }

    console.log("Connected to GLAMMI MySQL Database successfully!");
});

// Export connection for other backend files
module.exports = db;
