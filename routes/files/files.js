import { Router } from "express";
import { FilesController } from "../../controllers/files.js";
import { upload } from "../../middlewares/filesPost.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { patchErrorHandler } from "../../middlewares/errroBodyHandler.js";
import { postErrorHandler, postFileErrorHandler } from "../../middlewares/postErrorHandler.js";


export const createFilesRoutes = ({filesModel}) => {
    const filesRoutes = Router()
    const filesController = new FilesController({filesModel})
    
    // auth
    filesRoutes.post(
        '/register', 
        upload.none(),
        postErrorHandler, 
        filesController.createUser
    )
    filesRoutes.post(
        '/login', 
        upload.none(),
        postErrorHandler, 
        filesController.login
    )
    // files
    filesRoutes.get('/files', verifyToken, filesController.getAllFiles)
    filesRoutes.post(
        '/files', 
        verifyToken, 
        upload.single('route_file'), 
        postFileErrorHandler(filesModel),
        filesController.createFile
    )
    filesRoutes.get('/files/:id', verifyToken, filesController.getFileById)
    filesRoutes.delete('/files/:id', verifyToken, filesController.deleteFile)

    filesRoutes.patch(
        '/files/:id', 
        verifyToken,
        upload.single('route_file'), 
        patchErrorHandler(filesModel),
        filesController.updateFile
    )

    return filesRoutes
}

