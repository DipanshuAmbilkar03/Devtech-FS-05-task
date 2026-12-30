const express = require("express")
const router = express.Router()
const { applyLeave, myLeaves, allLeaves, updateLeave } = require("../controllers/leave.controller")
const { auth, admin } = require("../middleware/auth")

router.post("/apply", auth, applyLeave)
router.get("/my", auth, myLeaves)
router.get("/all", auth, admin, allLeaves)
router.put("/:id", auth, admin, updateLeave)

module.exports = router
