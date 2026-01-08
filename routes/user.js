const express = require('express')

const contactRouter = express.Router()

const { register, login, updateUser, updatePassword, deleteUser, getAllAcounts, admindeleteuser } = require('../Controllers/user');
const { validRegister, validation, validLogin } = require('../Middelwares/Validation');
const { isAuth } = require('../Middelwares/isAuth');
const upload = require('../Middelwares/multer');




contactRouter.post('/register', validRegister, validation, register)

contactRouter.post('/login', validLogin, validation, login)

contactRouter.get('/currentUser', isAuth, (req, res) => res.status(200).send(req.user))

contactRouter.put('/updateUser', isAuth, upload.single("avatar"), updateUser)

contactRouter.put('/updatePassword', isAuth, updatePassword)


contactRouter.delete('/deleteUser', deleteUser)


contactRouter.delete('/admindeleteUser/:id',  admindeleteuser)

contactRouter.get('/getAllAcounts', getAllAcounts)



module.exports = contactRouter