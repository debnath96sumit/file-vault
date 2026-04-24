import multer from "multer";

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (_req, file, cb)=>{
        const allowedMimeType = [
            'image/jpeg',
            'image/jpg',
            'image/webp',
            'application/pdf',
            'text/plain'
        ];

        if(allowedMimeType.includes(file.mimetype)) {
            cb(null, true)
        }else {
            cb(new Error(`File type ${file.mimetype} is not allowed`))
        };
    },
})

export default upload;