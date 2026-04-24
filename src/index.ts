import express from 'express';
import dotenv from 'dotenv';
import migrate from './config/migrate';
import notesRouter from './routes/notes';
// import filesRouter from './routes/files';
dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (_req, res)=>{
    res.json({Status: 'OK'});
})

app.use('/notes', notesRouter);
// app.use('/files', filesRouter);
const start = async () => {
    await migrate();
    app.listen(PORT, ()=>{
        console.log(`Server running on port ${PORT}`);
    })
}

start();