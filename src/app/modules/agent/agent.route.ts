import { Router } from "express";
import { UserControllers } from "../user/user.controller";
import { checkAuth } from "../../middlewares/checkAuth";
import { Role } from "../user/user.interface";
import { AgentControllers } from "./agent.controller";
import { validateRequest } from "../../middlewares/validateRequest";
import { WalletValidations } from "../wallet/wallet.validation";

const router = Router()

router.post('/cash-in', checkAuth(Role.AGENT), validateRequest(WalletValidations.cashInZod), AgentControllers.cashIn)
router.post('/cash-out', checkAuth(Role.AGENT), validateRequest(WalletValidations.cashOutZod), AgentControllers.cashOut)


export const AgentRoutes = router;