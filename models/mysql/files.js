import mysql from "mysql2/promise"
import fs from "fs/promises"
import path from "path"
import bcrypt from "bcrypt"

const DEFAULT_CONFIG = {
    host: 'localhost',
    user: 'root',
    port: 3306,
    password: 'admin',
    database: 'reg-app-practice'
}

const conectionString = process.env.DATABASE_URL ?? DEFAULT_CONFIG
const conection = await mysql.createConnection(conectionString)

export class FilesModel{
    static async createUser({ id, email, username, password }){
        const hashedPassword = await bcrypt.hash(password, 10)
        try {
            await conection.query(
                "INSERT INTO users (id, email, username, password) VALUES (?, ?, ?, ?)",
                [id, email, username, hashedPassword]
            )
        } catch (error) {
            throw new Error(error.message)
        } 

        const [userCreated] = await conection.query(
            "SELECT id, email, username FROM users WHERE id = ?",
            [id]
        )
        return userCreated[0]
    }

    static async login({email, password}){
        const [user] = await conection.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        )
        if(user.length === 0) throw new Error("User not found")

        const isPasswordCorrect = await bcrypt.compare(password, user[0].password)
        if(!isPasswordCorrect) throw new Error("Invalid password")
        return {
            message: "Inicio de sesion exitoso",
            user: {
                id: user[0].id,
                email: user[0].email,
                username: user[0].username
            } 
        }
    }

    static async getAllFiles(){
        const [files] = await conection.query('SELECT * FROM expedientes')
        return files
    }

    static async getFileById({ id }){
        const [file] = await conection.query('SELECT * FROM expedientes WHERE CI = ?', [id])
        if(file.length === 0) return null
        return file[0]
    }

    static async createFile({ fileData, file}){
        const { CI, propietario} = fileData
        try {
            await conection.query(
                `INSERT INTO expedientes 
                (CI, propietario, route_file) 
                VALUES (?, ?, ?)`,
                [CI, propietario, file]
            )
        } catch (error) {
            throw new Error(error)
        }
        const [resultFile] = await conection.query(
            'SELECT * FROM expedientes WHERE CI = ?',
            [CI]
        )
        return resultFile[0]
    }

    static async deleteFile({ id }){
        try {
            const [result] = await conection.query(
                'DELETE FROM expedientes WHERE CI = ?', [id]
            )
            return result
        } catch (error) {
            throw new Error(error)           
        }
    }

    static async updateFile({ id, fileData }){
        try {
            let params = []
            let query = 'UPDATE expedientes SET '
            const dataToUpdate = Object.keys(fileData).filter(key => ![null, undefined].includes(fileData[key]))
            dataToUpdate.forEach((key, index) => {
                query += `${key} = ?`
                params.push(fileData[key])
                if(index < dataToUpdate.length - 1){
                    query += ', '
                }
            })

            query += ' WHERE CI = ?'
            params.push(id)

            if(fileData.route_file){
                try {
                    const resultFile = await conection.query(
                        'SELECT route_file FROM expedientes WHERE CI = ?', [id]
                    )
                    const ruta = path.join(process.cwd(), "storage", resultFile[0][0].route_file); 
                    await fs.unlink(ruta)
                } catch (error) {}
            }
            const [result] = await conection.query(
                query, params
            )
            const { CI } = fileData
            const idActual = CI ?? id
            const [updatedFile] = await conection.query(
                'SELECT * FROM expedientes WHERE CI = ?',
                [idActual] 
            )
            return updatedFile[0]
        } catch (error) {
            throw new Error(error)
        }
        
    }
}