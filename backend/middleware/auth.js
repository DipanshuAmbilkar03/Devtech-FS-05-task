const jwt = require("jsonwebtoken")

function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1]
  if (!token) return res.status(401).json({ success: false, message: "No token" })
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "secret123")
    next()
  } catch {
    res.status(401).json({ success: false, message: "Invalid token" })
  }
}

function admin(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ success: false, message: "Admin only" })
  next()
}

module.exports = { auth, admin }
