import multer from "multer";
import path from "path"
const storage = multer.diskStorage({
    destination: function (req, file, cb){
        cb(null, 'storage/')
    },
    filename: function (req, file, cb){
        const normalizedName = Buffer.from(file.originalname, 'latin1').toString('utf8');
        cb(null, `${crypto.randomUUID() + '-' + normalizedName}`)
    }

})

export const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
    const fileExtension = path.extname(file.originalname).toLowerCase();
    const isPDF = fileExtension === '.pdf';
    
    const isMimePDF = file.mimetype === 'application/pdf';

    if (isPDF && isMimePDF) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no válido. Solo se permiten archivos PDF.'), false);
    }
  }
})