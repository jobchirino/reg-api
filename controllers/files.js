import { SECRET_JWT_KEY } from "../config.js"
import jwt from "jsonwebtoken"

const createToken = (id, username) => {
    const token = jwt.sign(
        {id: id, username: username}, 
        SECRET_JWT_KEY,
        {expiresIn: "5h"}
    )

    return token
}

export class FilesController {
    constructor ({filesModel}){
        this.filesModel = filesModel
    }

    createUser = async (req, res) => {
        const input =  {
            id: crypto.randomUUID(),
            ...req.body
        }

        try {
            const userCreated = await this.filesModel.createUser(input)
            const token = createToken(userCreated.id, userCreated.username)
            return res.status(201).json({ user: userCreated , token: token})

        } catch (error) {
            const duplicateEmail = ['duplicate entry', 'email'].every(term => error.message.toLowerCase().includes(term))
            const duplicateUsername = ['duplicate entry', 'username'].every(term => error.message.toLowerCase().includes(term))
            if (duplicateEmail)    return res.status(409).json({ error: 'Email no disponible' })
            if (duplicateUsername) return res.status(409).json({ error: 'Username no disponible' })
            
            res.status(500).json({ error: "Error desconocido" })
        }
    }

    login = async (req, res) => {
        try {
            const result = await this.filesModel.login(req.body)
            const token = createToken(result.user.id, result.user.username)
            result.token = token
            return res.json(result)
            
        } catch (error) {
            if (error.message === "User not found") return res.status(404).json({ error: "Este usuario no existe" })
            if (error.message === "Invalid password") return res.status(401).json({ error: "Contraseña incorrecta" })
            
            return res.status(500).json({ error: "Error desconocido" })
        }
    }

    getAllFiles = async (req, res) => {
        try {
            const files = await this.filesModel.getAllFiles()
            res.json(files)
        } catch (error) {
            res.status(500).json({message: 'Internal Server Error'})     
        }
    }

    getFileById = async (req, res) => {
        const { id } = req.params
        const file = await this.filesModel.getFileById({ id })
        if (file) res.json(file) 
        return res.status(404).json({message: 'Expediente no encontrado'})
    }

    createFile = async(req, res) => {
        if(!req.file){
            return res.status(400).json({ error: 'El archivo es necesario' })
        }
        try {
            const resultFile = await this.filesModel.createFile({ fileData: req.body, file: req.file.filename })
            return res.status(201).json({
                message: 'Expediente creado correctamente',
                file: resultFile
            })
        } catch (error) {
            if(error.message.toLowerCase().includes('duplicate entry')){
                return res.status(409).json({ error: 'Ya existe un archivo con esa CI' })
            }
            return res.status(500).json({ error: "Ha ocurrido un error desconocido" })
        }
        
    }

    deleteFile = async (req, res) => {
        const { id } = req.params

        try {
            const result = await this.filesModel.deleteFile({ id })
            if(result.affectedRows === 0){
                return res.status(404).json({ message: 'Expediente no encontrado' })
            }
            res.json({ message: 'Expediente eliminado correctamente' })
        } catch (error) {
            if (error.message.toLowerCase().includes('truncated incorrect double value')) 
                return res.status(400).json({ error: 'El ID debe ser un número válido' })
            res.status(500).json({ message: 'Error desconocido' })
        }
    }

    updateFile = async (req, res) => {
        const { id } = req.params
        const fileName = req.file? req.file.filename : undefined;
        try {
            const result = await this.filesModel.updateFile({ id, fileData: {...req.body, route_file: fileName} })
            
            res.json({
                message: 'Expediente actualizado correctamente',
                file: result
            })
        } catch (error) {
            if(error.message.toLowerCase().includes('duplicate entry')){
                return res.status(400).json({ error: 'Ya existe un expediente con esa CI' })
            }
            res.status(500).json({ message: 'Error desconocido' })
        }
    }
}