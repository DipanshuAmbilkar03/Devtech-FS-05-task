const db = require("../config/db")

function pad(n) {
  return String(n).padStart(2, "0")
}

function today() {
  const d = new Date()
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
}

function now() {
  const d = new Date()
  return today() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds())
}

async function checkIn(req, res) {
  try {
    const date = today()
    const [old] = await db.query("SELECT id FROM attendance WHERE user_id = ? AND date = ?", [req.user.id, date])
    if (old.length) {
      return res.status(400).json({
        success: false,
        message: "Already checked in today"
      })
    }
    await db.query("INSERT INTO attendance (user_id, date, check_in) VALUES (?, ?, ?)", [req.user.id, date, now()])
    res.json({
      success: true,
      message: "Checked in at " + now()
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

async function checkOut(req, res) {
  try {
    const date = today()
    const [rows] = await db.query("SELECT * FROM attendance WHERE user_id = ? AND date = ?", [req.user.id, date])
    if (!rows.length) {
      return res.status(400).json({
        success: false,
        message: "Check in first"
      })
    }
    if (rows[0].check_out) {
      return res.status(400).json({
        success: false,
        message: "Already checked out"
      })
    }
    const outTime = now()
    await db.query("UPDATE attendance SET check_out = ? WHERE id = ?", [outTime, rows[0].id])
    const hours = ((new Date(outTime) - new Date(rows[0].check_in)) / 3600000).toFixed(2)
    await db.query("UPDATE attendance SET working_hours = ? WHERE id = ?", [hours, rows[0].id])
    res.json({
      success: true,
      message: "Checked out at " + outTime,
      workingHours: hours
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

async function myAttendance(req, res) {
  try {
    const { from, to } = req.query
    let sql = "SELECT * FROM attendance WHERE user_id = ?"
    const p = [req.user.id]
    if (from) {
      sql += " AND date >= ?"
      p.push(from)
    }
    if (to) {
      sql += " AND date <= ?"
      p.push(to)
    }
    sql += " ORDER BY date DESC"
    const [rows] = await db.query(sql, p)
    res.json({
      success: true,
      attendance: rows
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

async function allAttendance(req, res) {
  try {
    const { from, to, userId } = req.query
    let sql = "SELECT a.*, u.name, u.email FROM attendance a JOIN users u ON u.id = a.user_id WHERE 1=1"
    const p = []
    if (userId) {
      sql += " AND a.user_id = ?"
      p.push(userId)
    }
    if (from) {
      sql += " AND a.date >= ?"
      p.push(from)
    }
    if (to) {
      sql += " AND a.date <= ?"
      p.push(to)
    }
    sql += " ORDER BY a.date DESC"
    const [rows] = await db.query(sql, p)
    res.json({
      success: true,
      attendance: rows
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

async function report(req, res) {
  try {
    const userId = req.user.role === "admin" && req.query.userId ? req.query.userId : req.user.id
    const month = Number(req.query.month) || new Date().getMonth() + 1
    const year = Number(req.query.year) || new Date().getFullYear()
    const daysInMonth = new Date(year, month, 0).getDate()
    const [rows] = await db.query(
      "SELECT * FROM attendance WHERE user_id = ? AND MONTH(date) = ? AND YEAR(date) = ? ORDER BY date",
      [userId, month, year]
    )
    const totalHours = rows.reduce((sum, row) => sum + Number(row.working_hours || 0), 0).toFixed(2)
    const percentage = ((rows.length / daysInMonth) * 100).toFixed(2)
    res.json({
      success: true,
      month: month,
      year: year,
      daysInMonth: daysInMonth,
      presentDays: rows.length,
      totalHours: totalHours,
      percentage: percentage,
      attendance: rows
    })
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message
    })
  }
}

module.exports = {
  checkIn,
  checkOut,
  myAttendance,
  allAttendance,
  report
}
