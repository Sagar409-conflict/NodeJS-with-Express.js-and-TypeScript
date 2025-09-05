import { Request, Response, NextFunction } from 'express';
import { setCache, getCache } from '../../services/redisService';

export async function setCacheController(req: Request, res: Response, next: NextFunction) {
  try {
    const { key, value, ttl } = req.body;
    await setCache(key, value, ttl);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function getCacheController(req: Request, res: Response, next: NextFunction) {
  try {
    const value = await getCache(req.params.key);
    res.json({ key: req.params.key, value });
  } catch (err) {
    next(err);
  }
}
