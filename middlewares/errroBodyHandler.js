import { validatePartialFileData } from "../schemas/filesSchema.js"
import fs from "fs"
import { createCustomError } from "./utils/customError.js"

export function patchErrorHandler (filesModel){
    return async (req, res, next) => {
        const { id } = req.params
        const testExistsId = await filesModel.getFileById({ id })
        if(!testExistsId) {
            if(req.file){
                fs.unlink(req.file.path, (err) => {
                    if(err) console.log('error borrando', err)
                })
            }
            return res.status(404).json({ message: 'Expediente no encontrado' })
        }
        if(
            (!req.body && !req.file) || 
            (!req.file && req.body.CI === "" && req.body.propietario === "")
        ) return res.status(400).json({ message: 'No se enviaron datos para actualizar' })
    
        const bodyToValidate = Object.fromEntries(
            Object.entries(req.body).filter(([key, value]) => value !== "")
        )
        const resultValidate = validatePartialFileData(bodyToValidate)
        
        if(!resultValidate.success){
            if(req.file){
                fs.unlink(req.file.path, (err) => {
                    if(err) console.log('error borrando', err)
                })
            }
            const customError = createCustomError(JSON.parse(resultValidate.error))
            return res.status(400).json({error: customError})
        }
        req.body = resultValidate.data
        next()
    }
}