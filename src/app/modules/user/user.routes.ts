import { Router } from "express";
import { UserControllers } from "./user.controller";
import { validateRequest } from "../../middlewares/validateRequest";
import { createUserZodSchema } from "./user.validation";
import { checkAuth } from "../../middlewares/checkAuth";
import { Role } from "./user.interface";
import { WalletValidations } from "../wallet/wallet.validation";



const router = Router();

router.post('/register', validateRequest(createUserZodSchema), UserControllers.createUser)
router.get('/all-users', checkAuth(Role.ADMIN, Role.SUPER_ADMIN), UserControllers.getAllUser)
router.post('/wallet/add', checkAuth(Role.USER), validateRequest(WalletValidations.addMoneyZod), UserControllers.addMoney)
router.post('/wallet/withdraw', checkAuth(Role.USER), validateRequest(WalletValidations.withdrawZod), UserControllers.withdraw)
router.post('/wallet/send', checkAuth(Role.USER), validateRequest(WalletValidations.sendMoneyZod), UserControllers.sendMoney)
router.get('/transactions/me', checkAuth(Role.USER, Role.AGENT), UserControllers.transaction)


export const UserRoutes = router;