import jwt from "jsonwebtoken"
import { SECRET_JWT_KEY } from "../config.js"

export const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization
    if(!authHeader) return res.status(401).json({ error: "Token de autorización requerido" })

    const token = authHeader.split(" ")[1]
    if(!token) return res.status(401).json({ error: "Token de autorización requerido" })

    try {
        const decoded = jwt.verify(token, SECRET_JWT_KEY)
        req.user = decoded
        next()
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                message: 'Token expirado. Por favor, inicie sesión de nuevo.' 
            });
        }
        return res.status(403).json({ 
            message: 'Token inválido.' 
        });
    }
}