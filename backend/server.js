
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const db = require("./db");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/api/health", (req, res) => {
    res.json({
        message: "GLAMMI backend is running successfully!"
    });
});

// USER REGISTRATION
app.post("/api/register", async (req, res) => {
    try {
        const { full_name, username, email, password } = req.body;

        // Check for empty fields
        if (!full_name || !username || !email || !password) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        // Check if username or email already exists
        const checkSql = `
            SELECT * FROM users
            WHERE username = ? OR email = ?
        `;

        db.query(checkSql, [username, email], async (error, results) => {
            if (error) {
                console.log(error);
                return res.status(500).json({
                    message: "Database error."
                });
            }

            if (results.length > 0) {
                return res.status(409).json({
                    message: "Username or email already exists."
                });
            }

            try {
                // Hash the password
                const hashedPassword = await bcrypt.hash(password, 10);

                // Insert user into database
                const insertSql = `
                    INSERT INTO users
                    (full_name, username, email, password_hash)
                    VALUES (?, ?, ?, ?)
                `;

                db.query(
                    insertSql,
                    [full_name, username, email, hashedPassword],
                    (error, result) => {
                        if (error) {
                            console.log(error);
                            return res.status(500).json({
                                message: "Registration failed."
                            });
                        }

                        res.status(201).json({
                            message: "Registration successful!",
                            user_id: result.insertId
                        });
                    }
                );
            } catch (error) {
                console.log(error);
                res.status(500).json({
                    message: "Something went wrong."
                });
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Something went wrong."
        });
    }
});

// USER LOGIN
app.post("/api/login", (req, res) => {
    const { username, password } = req.body;

    // Check for empty fields
    if (!username || !password) {
        return res.status(400).json({
            message: "Please enter your username and password."
        });
    }

    // Find user in database
    const sql = `
        SELECT user_id, full_name, username, email, password_hash
        FROM users
        WHERE username = ?
    `;

    db.query(sql, [username], async (error, results) => {
        if (error) {
            console.log(error);
            return res.status(500).json({
                message: "Database error."
            });
        }

        // Check if user exists
        if (results.length === 0) {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        const user = results[0];

        try {
            // Compare entered password with stored password hash
            const passwordMatch = await bcrypt.compare(
                password,
                user.password_hash
            );

            if (!passwordMatch) {
                return res.status(401).json({
                    message: "Invalid username or password."
                });
            }

            // Login successful
            res.status(200).json({
                message: "Login successful!",
                user: {
                    user_id: user.user_id,
                    full_name: user.full_name,
                    username: user.username,
                    email: user.email
                }
            });

        } catch (error) {
            console.log(error);
            res.status(500).json({
                message: "Something went wrong."
            });
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`GLAMMI server is running on http://localhost:${PORT}`);
});
