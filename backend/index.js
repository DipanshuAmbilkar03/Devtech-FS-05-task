require("dotenv").config()
const express = require("express")
const cors = require("cors")
const db = require("./config/db")
const authRouter = require("./routes/auth.router")
const attendanceRouter = require("./routes/attendance.router")
const leaveRouter = require("./routes/leave.router")

const app = express()
app.use(cors())
app.use(express.json())

app.get("/", (req, res) => res.json({ success: true, message: "Attendance API running" }))
app.use("/auth", authRouter)
app.use("/attendance", attendanceRouter)
app.use("/leave", leaveRouter)

async function start() {
  try {
    await db.query("CREATE DATABASE IF NOT EXISTS attendance_db")
    await db.query("CREATE TABLE IF NOT EXISTS users (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(100) UNIQUE NOT NULL, password VARCHAR(255) NOT NULL, role ENUM('employee','admin') DEFAULT 'employee')")
    await db.query("CREATE TABLE IF NOT EXISTS attendance (id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, date DATE NOT NULL, check_in DATETIME, check_out DATETIME, working_hours DECIMAL(5,2) DEFAULT 0, FOREIGN KEY (user_id) REFERENCES users(id))")
    await db.query("CREATE TABLE IF NOT EXISTS leaves (id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, from_date DATE NOT NULL, to_date DATE NOT NULL, reason VARCHAR(255) NOT NULL, status ENUM('pending','approved','rejected') DEFAULT 'pending', FOREIGN KEY (user_id) REFERENCES users(id))")
    app.listen(process.env.PORT || 5000, () => console.log("Server running on port " + (process.env.PORT || 5000)))
  } catch (e) {
    console.log("MySQL not ready, retry in 3s. Start MySQL first.")
    setTimeout(start, 3000)
  }
}

start()
