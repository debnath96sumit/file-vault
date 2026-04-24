import { Router, Request, Response, json } from 'express';
import { PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import s3 from '../config/s3';
import pool from '../config/db';
import upload from '../middlewares/upload';

const router = Router();
const BUCKET = process.env.S3_BUCKET_NAME!;

router.post('/upload', upload.single('file'), async (req: Request, res: Response) => {
    if (!req.file) {
        res.status(400).json({error: 'No file uploaded'});
        return;
    }

    const { originalname, mimetype, size, buffer } = req.file;   

    const s3Key = `upload/${Date.now()}-${originalname.replace(/\s+/g, '-')}`;

    try {
        await s3.send(
            new PutObjectCommand({
                Bucket: BUCKET,
                Key: s3Key,
                Body: buffer,
                ContentType: mimetype,
            })
        );

        const result = await pool.query(
            `INSERT INTO files (original_name, s3_key, mime_type, size) values ($1, $2, $3, $4) RETURNING *`, [originalname, s3Key, mimetype, size]
        );

        res.status(201).json(result.rows[0]);
        return;
    } catch (err) {
        console.error(err);
    res.status(500).json({ error: 'Upload failed' });
    }
});

router.get('/', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT * FROM files ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch files' });
  }
});
router.get('/:id/download', async (req: Request, res: Response)=>{
    const {id} = req.params;

    try {
        
        const result = await pool.query(
            `SELECT * FROM files WHERE id = $1`, [id]
        );
    
        if (result.rows.length === 0) {
            res.status(404).json({ error: 'File not found' });
          return;
        }
    
        const file = result.rows[0];
    
        const command = new GetObjectCommand({
            Bucket: BUCKET,
            Key: file.s3_key
        });
    
        const presignedUrl = await getSignedUrl(s3, command, {expiresIn: 60});
    
        res.status(200).json({ url : presignedUrl});
        return;
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to generate download URL' 
        });
        return;
    }
})

router.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    // 1. Fetch file record
    const result = await pool.query(
      `SELECT * FROM files WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    const file = result.rows[0];

    await s3.send(
        new DeleteObjectCommand({
            Bucket: BUCKET,
            Key: file.s3_key
        })
    );

    await pool.query(`DELETE FROM files WHERE id = $1`, [id]);

    res.json({message: 'File deleted', file});
    return;
} catch(err) {
console.error(err);
    res.status(500).json({ error: 'Failed to delete file' });
}
})

export default router;