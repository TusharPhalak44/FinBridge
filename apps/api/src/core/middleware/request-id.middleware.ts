import crypto from "node:crypto";
import type { NextFunction, Response } from "express";
import type { RequestContextRequest } from "../http/request-context.js";

export function requestIdMiddleware(req: RequestContextRequest, res: Response, next: NextFunction): void {
  const requestId = req.header("x-request-id") ?? crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader("x-request-id", requestId);
  next();
}
