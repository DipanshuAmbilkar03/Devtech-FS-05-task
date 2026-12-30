const express = require("express")
const router = express.Router()
const { register, login, allUsers } = require("../controllers/auth.controller")
const { auth, admin } = require("../middleware/auth")

router.post("/register", register)
router.post("/login", login)
router.get("/users", auth, admin, allUsers)

module.exports = router
