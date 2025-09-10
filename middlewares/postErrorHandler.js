import { validateDataFile } from "../schemas/filesSchema.js"
import { validateLogin, validateUser } from "../schemas/usersSchema.js"
import { createCustomError } from "./utils/customError.js"
import fs from "fs"

export function postErrorHandler (req, res, next){
    const result = 
        req.url === "/login"? 
            validateLogin(req.body) :
            validateUser(req.body)

    if(!result.success){
        const customError = createCustomError(JSON.parse(result.error))
        return res.status(400).json({ error: customError })
    }
    req.body = result.data
    next()
}

export function postFileErrorHandler (filesModel){
    return async (req, res, next) => {
        const result = validateDataFile(req.body)
        if(!result.success){
            if(req.file){
                fs.unlink(req.file.path, (err) => {
                    if(err) console.log('error borrando', err)
                })
            }
            const customError = createCustomError(JSON.parse(result.error))
            return res.status(400).json({ error: customError })
        }
        const id = result.data.CI
        const testExistsId = await filesModel.getFileById({ id })
        if(testExistsId) {
            if(req.file){
                fs.unlink(req.file.path, (err) => {
                    if(err) console.log('error borrando', err)
                })
            }
            return res.status(409).json({ error: "Ya existe un archivo con esa CI." })
        }
        req.body = result.data
        next()
    }
}