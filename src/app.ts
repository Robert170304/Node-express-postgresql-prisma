import express from 'express';
import type { Application, Request, Response } from 'express';
import cors from 'cors';
import routes from './routes/v1/index';
import { errorHandler } from './middlewares/error.middleware';

const app: Application = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.use('/api/v1', routes);

app.use(errorHandler);

export default app;
