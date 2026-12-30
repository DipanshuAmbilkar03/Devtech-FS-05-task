const express = require("express")
const router = express.Router()
const { checkIn, checkOut, myAttendance, allAttendance, report } = require("../controllers/attendance.controller")
const { auth, admin } = require("../middleware/auth")

router.post("/check-in", auth, checkIn)
router.post("/check-out", auth, checkOut)
router.get("/my", auth, myAttendance)
router.get("/all", auth, admin, allAttendance)
router.get("/report", auth, report)

module.exports = router
