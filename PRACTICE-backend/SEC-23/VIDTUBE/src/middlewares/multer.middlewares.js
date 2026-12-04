import multer from "multer";
import path from "path";
import crypto from "crypto"

const storage = multer.diskStorage({
    destination: function (req, res, cb) {
        cb(null, './public/temp')
    },
    filename: function 
    (req, file, cb) {
        const uniqueName = crypto.randomUUID();
        const extention = path.extname(file.originalname); 
        cb(null, uniqueName + extention)
    }
})

export const upload = multer({
    storage
})