import { Router } from "express";
import { AdminControllers } from "./admin.controller";
import { checkAuth } from "../../middlewares/checkAuth";
import { Role } from "../user/user.interface";

const router = Router()

router.get('/users', checkAuth(Role.ADMIN, Role.SUPER_ADMIN),AdminControllers.getAllUser)
router.get('/agents', checkAuth(Role.ADMIN, Role.SUPER_ADMIN),AdminControllers.getAllAgents)
// Agents
router.get('/wallets', checkAuth(Role.ADMIN, Role.SUPER_ADMIN),AdminControllers.getAllAgentWallets)
router.get('/transactions', checkAuth(Role.ADMIN, Role.SUPER_ADMIN),AdminControllers.getAllAgentTransactions)
router.patch('/wallet-block/:phone', checkAuth(Role.ADMIN, Role.SUPER_ADMIN),AdminControllers.blockWallet)
router.patch('/wallet-unblock/:phone', checkAuth(Role.ADMIN, Role.SUPER_ADMIN),AdminControllers.unblockWallet)


export const AdminRoutes = router