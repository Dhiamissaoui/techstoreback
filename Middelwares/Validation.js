const { body, validationResult } = require("express-validator");

exports.validRegister = [
    body('email', 'wrong email').isEmail(),
    body('password', 'your password must contain more then 8 char').isLength({ min: 8 })
]

exports.validLogin = [
    body('email', 'wrong Email from Login').isEmail()
]

exports.validation = (req, res, next) => {
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
        return res.status(400).send(errors)
    }

    next()

}