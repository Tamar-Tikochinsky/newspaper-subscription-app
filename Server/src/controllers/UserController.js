import User from "../models/User.js";
import Address from "../models/Address.js";

// GET – כל המשתמשים (Admin בלבד)
export const getUsers = async (req, res) => {
    try {
        const users = await User.find()
               .select("-password")
               .populate('address');
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET – משתמש לפי id (Admin או המשתמש עצמו)
export const getUserById = async (req, res) => {
    try {
        if (!req.user.isAdmin && req.user.id !== req.params.id) {
            return res.status(403).json({ message: "Access denied" });
        }

        const user = await User.findById(req.params.id)
            .select("-password")
            .populate('address');

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PUT – עדכון פרטים אישיים (בלי מנוי!)
export const updateUser = async (req, res) => {
    try {
        if (!req.user.isAdmin && req.user.id !== req.params.id) {
            return res.status(403).json({ message: "Access denied" });
        }

        const allowedUpdates = {
            fullName: req.body.fullName,
            phone: req.body.phone,
        };

        // Handle address creation/update
        if (req.body.address && Object.keys(req.body.address).length > 0) {
            const { city, street, houseNumber, zipCode } = req.body.address;
            
            // Create new address document
            const newAddress = await Address.create({
                city,
                street,
                houseNumber,
                zipCode,
            });
            allowedUpdates.address = newAddress._id;
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            allowedUpdates,
            { new: true }
        ).select("-password").populate('address');

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(updatedUser);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// DELETE – מחיקת משתמש (Admin בלבד)
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        await user.deleteOne();
        res.json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
