"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const AppError_1 = __importDefault(require("../../errorHelpers/AppError"));
const transaction_model_1 = require("../transaction/transaction.model");
const user_interface_1 = require("../user/user.interface");
const user_model_1 = require("../user/user.model");
const wallet_interface_1 = require("../wallet/wallet.interface");
const wallet_model_1 = require("../wallet/wallet.model");
const http_status_codes_1 = __importDefault(require("http-status-codes"));
const getAllUser = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (role = 'USER') {
    const users = yield user_model_1.User.find({ role: role });
    const totalUsers = users.length;
    return {
        data: users,
        meta: {
            total: totalUsers,
        },
    };
});
const getAllAgentWallets = () => __awaiter(void 0, void 0, void 0, function* () {
    const agents = yield user_model_1.User.find({ role: user_interface_1.Role.AGENT }).populate("wallet");
    return agents.map(agent => ({
        agentId: agent._id,
        name: agent.name,
        phone: agent.phone,
        wallet: agent.wallet,
    }));
});
const getAllAgentTransactions = () => __awaiter(void 0, void 0, void 0, function* () {
    const agents = yield user_model_1.User.find({ role: user_interface_1.Role.AGENT }).select("_id");
    const agentIds = agents.map(agent => agent._id);
    const transactions = yield transaction_model_1.Transaction.find({
        $or: [
            { from: { $in: agentIds } },
            { to: { $in: agentIds } },
        ],
    })
        .populate("from", "name phone role")
        .populate("to", "name phone role")
        .sort({ createdAt: -1 });
    return transactions;
});
const blockWallet = (phone) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findOne({ phone });
    if (!user) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User not found");
    }
    const wallet = yield wallet_model_1.Wallet.findByIdAndUpdate(user.wallet, { status: wallet_interface_1.WalletStatus.BLOCKED }, { new: true });
    if (!wallet) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Wallet not found");
    }
    return wallet;
});
const unblockWallet = (phone) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findOne({ phone });
    if (!user) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User not found");
    }
    const wallet = yield wallet_model_1.Wallet.findByIdAndUpdate(user.wallet, { status: wallet_interface_1.WalletStatus.ACTIVE }, { new: true });
    if (!wallet) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Wallet not found");
    }
    return wallet;
});
exports.AdminService = {
    getAllUser,
    getAllAgentWallets,
    getAllAgentTransactions,
    blockWallet,
    unblockWallet
};
