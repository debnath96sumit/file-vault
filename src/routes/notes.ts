import { Router, Request, Response } from "express";
import pool from '../config/db';

const router = Router();


router.post('/', async (req: Request, res: Response) => {
    const {title, content} = req.body;

    if (!title || !content) {
        res.send(400).json({'error':'Title and content are required'});
        return;
    }

    try {
        const result = await pool.query(`
            INSERT INTO notes (title, content) values ($1, $2) RETURNING * 
            `, [title, content]);
            res.status(201).json(result.rows[0]);
            return;
    } catch (error) {
        res.send(500).json({'error':'Failed to create note'});
        return;
    }
})
router.get('/', async (req: Request, res: Response) => {
    try {
        const result = await pool.query(`
                SELECT * FROM notes ORDER BY created_at DESC
            `);
            res.status(200).json(result.rows);
            return;
    } catch (error) {
        res.send(500).json({'error':'Failed to fetch notes'});
        return;
    }
})
router.get('/:id', async (req: Request, res: Response) => {
    const {id} = req.params;

    try {
        const result = await pool.query(`
        SELECT * FROM notes WHERE id = $1
        `, [id]);

        if (result.rows.length === 0) {
        res.status(404).json({ error: 'Note not found' });
        return;
        }
        res.status(200).json(result.rows[0]);
        return;
    } catch (error) {
        res.send(500).json({'error':'Failed to fetch note'});
        return;
    }
})
router.delete('/:id', async (req: Request, res: Response) => {
        const {id} = req.params;

    try {
        const result = await pool.query(`
        DELETE FROM notes WHERE id = $1 RETURNING *
        `, [id]);

         if (result.rows.length === 0) {
        res.status(404).json({ error: 'Note not found' });
        return;
        }
        res.status(201).json({ message: 'Note deleted', note: result.rows[0] });
        return;
    } catch (error) {
        res.send(500).json({'error':'Failed to delete note'});
        return;
    }
})

export default router;