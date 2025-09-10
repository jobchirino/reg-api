import multer from "multer"

export function errorFilesHandler (err, req, res, next) {
    if (err instanceof multer.MulterError) {
        if(err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'El archivo supera el limite de 10mb' });
        if(err.code === 'LIMIT_UNEXPECTED_FILE') return res.status(400).json({ error: 'Solo puedes subir un archivo a la vez' });
        return res.status(400).json({ error: err });
    }
    if(err && err.message === 'Tipo de archivo no válido. Solo se permiten archivos PDF.') {
        return res.status(400).json({ error: err.message })
    }
    next(err)
}