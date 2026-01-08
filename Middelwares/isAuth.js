
var jwt = require('jsonwebtoken')
const User = require('../models/RegisterSchema')




exports.isAuth = async (req, res, next) => {
    try {
        const token = req.header('authorized')
        var decoded = jwt.verify(token, process.env.privateKey)

        if (!decoded) {
            return res.status(400).send({ errors: [{ msg: "wrong token" }] })
        }
        const user = await User.findById(decoded.id)


        req.user = user

        next()


    } catch (error) {
        res.status(500).send({ errors: [{ msg: "not authorized" }] })
    }
}

