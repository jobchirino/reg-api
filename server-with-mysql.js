import { createApp } from "./index.js";
import { FilesModel } from "./models/mysql/files.js";

createApp({filesModel: FilesModel})