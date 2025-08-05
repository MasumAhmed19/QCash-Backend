import { NextFunction, Request, Response } from "express";
import { envVars } from "../config/env";
import AppError from "../errorHelpers/AppError";
import { verifyToken } from "../utils/jwt";
import { JwtPayload } from "jsonwebtoken";
import httpStatus from "http-status-codes";
import { User } from "../modules/user/user.model";
import { Status } from "../modules/user/user.interface";

export const checkAuth =
  (...authRole: string[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const accessToken = req.headers.authorization;
      if (!accessToken) {
        throw new AppError(403, "No Token Recieved", "");
      }
      const verifiedToken = verifyToken(
        accessToken,
        envVars.JWT_ACCESS_SECRET
      ) as JwtPayload;

      const isUserExit = await User.findOne({ phone: verifiedToken.phone });

      if (!isUserExit) {
        throw new AppError(httpStatus.BAD_REQUEST, "User does not exits", "");
      }

      if (
        isUserExit.status === Status.SUSPEND 
      ) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "User is suspended",
        );
      }


      if (!authRole.includes(verifiedToken.role)) {
        throw new AppError(403, "You are not permitted to view these data", "");
      }
      req.user = verifiedToken;

      next();
    } catch (error) {
      next(error);
    }
  };
