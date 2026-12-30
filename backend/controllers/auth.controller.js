const db = require("../config/db")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

async function register(req, res) {
  try {
    const { name, email, password, role } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password required"
      })
    }
    const [old] = await db.query("SELECT id FROM users WHERE email = ?", [email])
    if (old.length) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      })
    }
    const hash = await bcrypt.hash(password, 10)
    const [r] = await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hash, role || "employee"]
    )
    res.status(201).json({
      success: true,
      message: "Registered",
      id: r.insertId
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email])
    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      })
    }
    const ok = await bcrypt.compare(password, rows[0].password)
    if (!ok) {
      return res.status(401).json({
        success: false,
        message: "Wrong password"
      })
    }
    const token = jwt.sign(
      {
        id: rows[0].id,
        role: rows[0].role
      },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "7d" }
    )
    res.json({
      success: true,
      token: token,
      user: {
        id: rows[0].id,
        name: rows[0].name,
        email: rows[0].email,
        role: rows[0].role
      }
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

async function allUsers(req, res) {
  try {
    const [rows] = await db.query("SELECT id, name, email, role FROM users ORDER BY id")
    res.json({
      success: true,
      users: rows
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

module.exports = {
  register,
  login,
  allUsers
}
