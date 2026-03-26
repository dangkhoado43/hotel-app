const Staff = require("../models/Staff");
const Department = require("../models/Department");
const path = require("path");

const getAllStaffs = async (req, res) => {
    try {
        const staffs = await Staff.find({}).lean();
        res.status(200).json(staffs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getStaffById = async (req, res) => {
    try {
        const staff = await Staff.findById(req.params.staffId);
        if (!staff) {
            return res.status(404).json({ message: "Staff not found" });
        }
        res.status(200).json(staff);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createNewStaff = async (req, res) => {
    const {
        departmentID,
        staffName,
        gender,
        birthday,
        address,
        identityNumber,
        position,
        salary,
        email,
        phoneNumber,
        active,
        image,
    } = req.body;

    console.log(staffName)
    console.log(gender)
    console.log(identityNumber)
    console.log(position)
    console.log(salary)
    console.log(phoneNumber)
    console.log(image)

    if (
        !staffName ||
        !gender ||
        !identityNumber ||
        !position ||
        !salary ||
        !phoneNumber
    ) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    const departmentExists = await Department.findById(departmentID).lean().exec();
    if (!departmentExists) {
        return res.status(404).json({ message: "Department not found!" });
    }

    const duplicateIdentityNumber = await Staff.findOne({ identityNumber })
        .collation({ locale: "en", strength: 2 })
        .lean()
        .exec();

    if (duplicateIdentityNumber) {
        return res.status(409).json({ message: "Identity Number already exists!" });
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : "";

    try {
        const staff = await Staff.create({
            departmentID,
            staffName,
            gender,
            birthday,
            address,
            identityNumber,
            position,
            salary,
            email,
            phoneNumber,
            active,
            image: imagePath,
        });

        return res
            .status(201)
            .json({ message: "Create new staff successfully!", staff });
    } catch (err) {
        return res.status(500).json({ message: "Failed to create staff" });
    }
};

const updateStaff = async (req, res) => {
    const staffId = req.params.staffId;

    const staff = await Staff.findById(staffId).exec();
    if (!staff) {
        return res.status(404).json({ message: "Staff not found!" });
    }

    const staffData = JSON.parse(req.body.data);

    // const {
    //     staffName,
    //     gender,
    //     birthday,
    //     address,
    //     identityNumber,
    //     position,
    //     salary,
    //     email,
    //     phoneNumber,
    //     active,
    //     departmentID,
    //     image
    // } = req.body;

    if (!staffData.staffName || !staffData.gender || !staffData.identityNumber || !staffData.position || !staffData.salary || !staffData.phoneNumber) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    const departmentExists = await Department.findById(staffData.departmentID).lean().exec();
    if (!departmentExists) {
        return res.status(404).json({ message: "Department not found!" });
    }

    const identityNumber = staffData.identityNumber

    const duplicateIdentityNumber = await Staff.findOne({
        identityNumber,
        _id: { $ne: staffId }
    })
        .collation({ locale: "en", strength: 2 })
        .lean()
        .exec();

    if (duplicateIdentityNumber) {
        return res.status(409).json({ message: "Identity Number already exists!" });
    }

    staff.staffName = staffData.staffName;
    staff.gender = staffData.gender;
    staff.birthday = staffData.birthday;
    staff.address = staffData.address;
    staff.identityNumber = staffData.identityNumber;
    staff.position = staffData.position;
    staff.salary = staffData.salary;
    staff.email = staffData.email;
    staff.phoneNumber = staffData.phoneNumber;
    staff.active = staffData.active;
    staff.departmentID = staffData.departmentID;

    if (req.file) {
        staff.image = `/uploads/${req.file.filename}`;
    }

    try {
        const updatedStaff = await staff.save();
        return res.status(200).json({ message: `'${updatedStaff.staffName}' updated successfully!`, staff: updatedStaff });
    } catch (err) {
        return res.status(500).json({ message: "Failed to update staff", error: err.message });
    }
};

const deleteStaff = async (req, res) => {
    try {
        const staff = await Staff.findByIdAndDelete(req.params.staffId);

        if (!staff) {
            return res.status(404).json({ message: "Staff not found!" });
        }

        return res.status(204).json({ message: "Staff deleted successfully!" });
    } catch (err) {
        return res.status(500).json({ message: "Failed to delete staff", error: err.message });
    }
};

module.exports = {
    getAllStaffs,
    getStaffById,
    createNewStaff,
    updateStaff,
    deleteStaff,
};
