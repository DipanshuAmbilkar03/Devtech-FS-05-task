const db = require("../config/db")

async function applyLeave(req, res) {
  try {
    const { fromDate, toDate, reason } = req.body
    if (!fromDate || !toDate || !reason) {
      return res.status(400).json({
        success: false,
        message: "From date, to date and reason required"
      })
    }
    const [r] = await db.query(
      "INSERT INTO leaves (user_id, from_date, to_date, reason) VALUES (?, ?, ?, ?)",
      [req.user.id, fromDate, toDate, reason]
    )
    res.status(201).json({
      success: true,
      message: "Leave applied",
      id: r.insertId
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

async function myLeaves(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT * FROM leaves WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    )
    res.json({
      success: true,
      leaves: rows
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

async function allLeaves(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT l.*, u.name, u.email FROM leaves l JOIN users u ON u.id = l.user_id ORDER BY l.id DESC"
    )
    res.json({
      success: true,
      leaves: rows
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

async function updateLeave(req, res) {
  try {
    const { status } = req.body
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected"
      })
    }
    await db.query("UPDATE leaves SET status = ? WHERE id = ?", [status, req.params.id])
    res.json({
      success: true,
      message: "Leave " + status
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

module.exports = {
  applyLeave,
  myLeaves,
  allLeaves,
  updateLeave
}
