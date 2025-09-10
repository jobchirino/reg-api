import express, { json } from "express"
import { createFilesRoutes } from "./routes/files/files.js"
import { errorFilesHandler } from "./middlewares/errorFilesHandler.js"

export const createApp = ({filesModel}) => {
    const app = express()
    const PORT = process.env.PORT ?? 1234
    app.use(json())
    app.disable("x-powered-by")
    
    app.use('/api', createFilesRoutes({filesModel}))
    app.use((err, req, res, next) => errorFilesHandler(err, req, res, next));

    app.use((req, res) => {
        res.status(404).json({ error: 'Esta ruta no existe' })
    })
    
    app.listen(PORT, () => {
        console.log(`Server listening on http://localhost:${PORT}`)
    })
}