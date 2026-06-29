import type { Response } from "express";
import type { RequestContextRequest } from "../../../core/http/request-context.js";
import { AuthService } from "../application/auth.service.js";
import { loginSchema, logoutSchema, refreshSchema } from "./auth.schemas.js";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  login = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = loginSchema.parse(req.body);
    const result = await this.authService.login(payload, req);
    res.status(200).json(result);
  };

  refresh = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = refreshSchema.parse(req.body);
    const result = await this.authService.refresh(payload, req);
    res.status(200).json(result);
  };

  logout = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = logoutSchema.parse(req.body);
    await this.authService.logout(payload, req);
    res.status(204).send();
  };

  me = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.authService.me(req);
    res.status(200).json(result);
  };
}
