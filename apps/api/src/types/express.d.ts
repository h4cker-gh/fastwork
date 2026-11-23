// Made by Hexo
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export {};
