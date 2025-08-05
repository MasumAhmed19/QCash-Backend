import { Router } from "express";
import { AuthControllers } from "./auth.controller";
import { checkAuth } from "../../middlewares/checkAuth";
import { Role } from "../user/user.interface";

const router = Router();

router.post('/login', AuthControllers.credentialLogin)
router.patch('/verify-nid', checkAuth(Role.ADMIN, Role.AGENT, Role.USER), AuthControllers.verifyUserWithNid)

export const AuthRotues = router;