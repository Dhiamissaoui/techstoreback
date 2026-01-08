const bcrypt = require('bcrypt');
const registerSchemma = require('../models/RegisterSchema');
const jwt = require("jsonwebtoken");
const Panier = require('../models/Panier');


// Add this after your imports
const DEFAULT_AVATARS = {
    male: "../uploads/maleAvatar.jpg",
    female: "../uploads/femaleAvatar.jpg",
    other: "../uploads/maleAvatar.jpg" // Default to male avatar
};

// Helper function to determine avatar URL
const getAvatarUrl = (gender, customUrl = null) => {
    if (customUrl && customUrl.trim() !== '') {
        return customUrl.trim();
    }
    return DEFAULT_AVATARS[gender] || DEFAULT_AVATARS.male;
};



// REGISTER - Updated to include gender
exports.register = async (req, res) => {
    try {
        const { firstName, lastName, email, phoneNum, password, gender, url, cart, role } = req.body;

        // Check if email exists
        const found = await registerSchemma.findOne({ email: email });
        if (found) {
            return res.status(400).send({ msg: "Email already exists" });
        }

        // Determine avatar URL
        const avatarUrl = getAvatarUrl(gender, url);

        // Determine user role - default to 'user' if not provided
        const userRole = role === 'admin' ? 'admin' : 'user';

        // Create new user with gender and avatar
        const newUser = new registerSchemma({
            firstName,
            lastName,
            email,
            phoneNum,
            gender: gender,
            password: "", // Will be set after hashing
            url: avatarUrl,
            role: userRole  // ✅ FIXED - use the calculated role
        });

        // Hash password
        const saltRounds = 10;
        const salt = bcrypt.genSaltSync(saltRounds);
        const hashedPassword = bcrypt.hashSync(password, salt);

        newUser.password = hashedPassword;

        // Generate JWT token
        const payload = { id: newUser._id };
        const token = jwt.sign(payload, process.env.privateKey, { expiresIn: '1h' });

        // Save user to database
        await newUser.save();

        // Save cart if provided
        if (Array.isArray(cart) && cart.length > 0) {
            const panier = new Panier({
                user: newUser._id,
                items: cart.map(item => ({
                    product: item.product,
                    qty: item.qty || 1
                }))
            });
            await panier.save();
        }

        res.status(200).send({
            msg: "Account created successfully",
            newUser: {
                _id: newUser._id,
                firstName: newUser.firstName,
                lastName: newUser.lastName,
                email: newUser.email,
                phoneNum: newUser.phoneNum,
                gender: newUser.gender,
                url: newUser.url,
                role: newUser.role  // ✅ Send back the actual role from the saved user
            },
            token
        });

    } catch (error) {
        res.status(500).send({ msg: 'Registration failed', error: error.message });
    }
};


// LOGIN - Updated to return gender in response
exports.login = async (req, res) => {
    try {

       
        const { email, password, cart } = req.body;


        const userEmail = await registerSchemma.findOne({ email });
        if (!userEmail) {
            return res.status(400).send({ msg: "Email not found!" });
        }
    

        const isMatched = await bcrypt.compare(password, userEmail.password);
        if (!isMatched) {
            return res.status(400).send({ msg: "Invalid password!" });
        }

        const payload = { id: userEmail._id };
        const token = jwt.sign(payload, process.env.privateKey, { expiresIn: '1h' });

        // Update or create cart
        if (Array.isArray(cart) && cart.length > 0) {
            const existingPanier = await Panier.findOne({ user: userEmail._id });

            if (existingPanier) {
                cart.forEach(item => {
                    const existingItem = existingPanier.items.find(
                        i => i.product.toString() === item.product
                    );

                    if (existingItem) {
                        existingItem.qty += item.qty || 1;
                    } else {
                        existingPanier.items.push({
                            product: item.product,
                            qty: item.qty || 1
                        });
                    }
                });
                await existingPanier.save();
            } else {
                const newPanier = new Panier({
                    user: userEmail._id,
                    items: cart.map(item => ({
                        product: item.product,
                        qty: item.qty || 1
                    }))
                });
                await newPanier.save();
            }
        }

        res.status(200).send({
            msg: "Login successfully",
            userEmail: {
                _id: userEmail._id,
                firstName: userEmail.firstName,
                lastName: userEmail.lastName,
                email: userEmail.email,
                phoneNum: userEmail.phoneNum,
                gender: userEmail.gender,
                url: userEmail.url,
                role: userEmail.role
            },
            token
        });

    } catch (error) {
        dispatch({
            type: FAIL,
            payload: error.response?.data?.msg || "Internal error"
        });
    }

};

// UPDATE USER - Updated to handle gender and file upload
exports.updateUser = async (req, res) => {
    try {
     

        const updatedData = { ...req.body };
        const currentUser = await registerSchemma.findById(req.user._id);

        if (!currentUser) {
            return res.status(404).send({ msg: "User not found" });
        }

        // Handle file upload (takes highest priority)
        if (req.file) {
            updatedData.url = `/uploads/${req.file.filename}`;
        } else {
            // Handle gender change logic
            if (updatedData.gender && updatedData.gender !== currentUser.gender) {
                // Check if user currently has a default avatar
                const hasDefaultAvatar = Object.values(DEFAULT_AVATARS).includes(currentUser.url);

                if (hasDefaultAvatar || !currentUser.url) {
                    // If user has default avatar or no avatar, update to new gender's default
                    updatedData.url = DEFAULT_AVATARS[updatedData.gender] || DEFAULT_AVATARS.male;
                }
                // If user has custom URL, keep it unchanged
            }

            // Handle custom URL input
            if (updatedData.url !== undefined) {
                if (updatedData.url.trim() === '') {
                    // If URL is cleared, revert to gender-based default
                    const genderToUse = updatedData.gender || currentUser.gender;
                    updatedData.url = DEFAULT_AVATARS[genderToUse] || DEFAULT_AVATARS.male;
                } else {
                    // Keep custom URL as is
                    updatedData.url = updatedData.url.trim();
                }
            }
        }

        // Remove empty fields
        Object.keys(updatedData).forEach(key => {
            if (updatedData[key] === '' && key !== 'gender' && key !== 'url') {
                delete updatedData[key];
            }
        });

        // Validate gender if provided
        if (updatedData.gender && !['male', 'female', 'other'].includes(updatedData.gender)) {
            return res.status(400).send({ msg: "Invalid gender value" });
        }

        const updatedUser = await registerSchemma.findByIdAndUpdate(
            req.user._id,
            { $set: updatedData },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).send({
            msg: "User updated successfully",
            updatedUser: {
                _id: updatedUser._id,
                firstName: updatedUser.firstName,
                lastName: updatedUser.lastName,
                email: updatedUser.email,
                phoneNum: updatedUser.phoneNum,
                gender: updatedUser.gender,
                url: updatedUser.url
            }
        });

    } catch (error) {
     
        res.status(500).send({
            msg: "User update failed",
            error: error.message,
            details: error.errors ? Object.keys(error.errors) : null
        });
    }
};


// UPDATE PASSWORD - No changes needed
exports.updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const isMatched = await bcrypt.compare(currentPassword, req.user.password);
        if (!isMatched) {
            return res.status(400).send({ msg: 'Current password is incorrect' });
        }

        const salt = bcrypt.genSaltSync(10);
        const hashedNewPassword = bcrypt.hashSync(newPassword, salt);

        await registerSchemma.findByIdAndUpdate(
            req.user._id,
            { $set: { password: hashedNewPassword } }
        );

        res.status(200).send({
            msg: "Password updated successfully"
        });

    } catch (error) {
   
        res.status(500).send({ msg: 'Password update failed', error: error.message });
    }
};

// DELETE USER - No changes needed
exports.deleteUser = async (req, res) => {
    try {
        const token = req.headers.authorized;
        if (!token) {
            return res.status(401).send({ msg: "No token provided" });
        }

        const decoded = jwt.verify(token, process.env.privateKey);
        const userId = decoded.id;

        const deletedUser = await registerSchemma.findByIdAndDelete(userId);
        if (!deletedUser) {
            return res.status(404).send({ msg: "User not found" });
        }

        res.status(200).send({
            msg: "User account deleted successfully",
            deletedUser: {
                id: deletedUser._id,
                email: deletedUser.email
            }
        });

    } catch (error) {
        res.status(500).send({ msg: 'User deletion failed', error: error.message });
    }
};

// GET CURRENT USER - (Optional, but useful)
exports.getCurrentUser = async (req, res) => {
    try {
        const user = await registerSchemma.findById(req.user._id).select('-password');

        if (!user) {
            return res.status(404).send({ msg: "User not found" });
        }

        // Ensure user has an avatar URL (fallback logic)
        if (!user.url) {
            user.url = DEFAULT_AVATARS[user.gender] || DEFAULT_AVATARS.male;
            await user.save();
        }

        res.status(200).send({
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phoneNum: user.phoneNum,
                gender: user.gender,
                url: user.url
            }
        });

    } catch (error) {
     
        res.status(500).send({ msg: 'Failed to get user data', error: error.message });
    }
};

exports.getAllAcounts = async (req, res) => {
    try {
        // Fetch all users from database, excluding password field for security
        const users = await registerSchemma.find({}).select('-password');

        // Return success response with users data
        res.status(200).json({
            success: true,
            message: 'Users fetched successfully',
            count: users.length,
            data: users
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
}


exports.admindeleteuser = async (req, res) => {
    try {

        const {id} = req.params
       
       await registerSchemma.findByIdAndDelete(id);
       
        res.status(200).send({
            msg: "User account deleted successfully"
        });

    } catch (error) {
       
        res.status(500).send({ msg: 'User deletion failed', error: error.message });
    }
}