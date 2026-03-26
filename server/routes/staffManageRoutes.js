const express = require('express')
const router = express.Router()
const StaffManageController = require('../controllers/StaffManageController')
const upload = require("../middleware/upload")

router.get('/', StaffManageController.getAllStaffs)
router.get('/:staffId', StaffManageController.getStaffById)
router.post('/', upload.single("staffImage"), StaffManageController.createNewStaff)
router.put('/:staffId', upload.single("staffImage"), StaffManageController.updateStaff)
router.delete('/:staffId', StaffManageController.deleteStaff)

module.exports = router