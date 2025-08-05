"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminRoutes = void 0;
const express_1 = require("express");
const admin_controller_1 = require("./admin.controller");
const checkAuth_1 = require("../../middlewares/checkAuth");
const user_interface_1 = require("../user/user.interface");
const router = (0, express_1.Router)();
router.get('/users', (0, checkAuth_1.checkAuth)(user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN), admin_controller_1.AdminControllers.getAllUser);
router.get('/agents', (0, checkAuth_1.checkAuth)(user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN), admin_controller_1.AdminControllers.getAllAgents);
// Agents
router.get('/wallets', (0, checkAuth_1.checkAuth)(user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN), admin_controller_1.AdminControllers.getAllAgentWallets);
router.get('/transactions', (0, checkAuth_1.checkAuth)(user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN), admin_controller_1.AdminControllers.getAllAgentTransactions);
router.patch('/wallet-block/:phone', (0, checkAuth_1.checkAuth)(user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN), admin_controller_1.AdminControllers.blockWallet);
router.patch('/wallet-unblock/:phone', (0, checkAuth_1.checkAuth)(user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN), admin_controller_1.AdminControllers.unblockWallet);
exports.AdminRoutes = router;
