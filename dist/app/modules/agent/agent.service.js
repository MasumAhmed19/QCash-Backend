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
exports.AgentService = void 0;
const http_status_codes_1 = __importDefault(require("http-status-codes"));
const user_model_1 = require("../user/user.model");
const AppError_1 = __importDefault(require("../../errorHelpers/AppError"));
const user_interface_1 = require("../user/user.interface");
const mongoose_1 = __importDefault(require("mongoose"));
const wallet_model_1 = require("../wallet/wallet.model");
const checkValidTransfer_1 = require("../../utils/checkValidTransfer");
const transaction_model_1 = require("../transaction/transaction.model");
const transaction_interface_1 = require("../transaction/transaction.interface");
const wallet_interface_1 = require("../wallet/wallet.interface");
const cashIn = (agentPhone, userPhone, amount) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    session.startTransaction();
    try {
        // step 0: user cannot transactioned between himself
        if (agentPhone === userPhone) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "You cannot transactioned between yourself");
        }
        // step 1: Agent find
        const agent = yield user_model_1.User.findOne({ phone: agentPhone });
        if (!agent) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Agent not found");
        }
        if (!agent.isVerified) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "You are not verified");
        }
        // Step 2: user find
        const user = yield user_model_1.User.findOne({ phone: userPhone });
        if (!user) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User not found");
        }
        if (user.role !== user_interface_1.Role.USER) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "You must be a user");
        }
        if (!user.isVerified) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "This user is not verified");
        }
        // step 3: find their wallet
        const agentWallet = yield wallet_model_1.Wallet.findById(agent.wallet);
        const userWallet = yield wallet_model_1.Wallet.findById(user.wallet);
        if (!userWallet) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User wallet is not found");
        }
        if (userWallet.status === wallet_interface_1.WalletStatus.BLOCKED) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_ACCEPTABLE, "User is blocked. Please emailed the authority");
        }
        if (!agentWallet) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Agent wallet is not found");
        }
        if (agentWallet.status === wallet_interface_1.WalletStatus.BLOCKED) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_ACCEPTABLE, "Agent is blocked. Please emailed the authority");
        }
        // step 4: check the transfer amount is valid or not
        if (!(0, checkValidTransfer_1.isValidTransfer)(amount, agentWallet.balance)) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "Agent does have sufficient balance");
        }
        const updateUserWallet = yield wallet_model_1.Wallet.findByIdAndUpdate(userWallet._id, {
            $inc: { balance: amount },
        }, { new: true, session });
        const updateAgentWallet = yield wallet_model_1.Wallet.findByIdAndUpdate(agentWallet._id, {
            $inc: { balance: -amount },
        }, { new: true, session });
        // step 5: create transaction
        const transaction = yield transaction_model_1.Transaction.create([
            {
                from: agent._id,
                to: user._id,
                amount: amount,
                type: transaction_interface_1.TransactionType.CASH_IN,
                status: transaction_interface_1.TransactionStatus.COMPLETED,
                initiator: agent._id,
            },
        ], { session });
        // step 6: save transaction id to their db
        yield user_model_1.User.findByIdAndUpdate(user._id, { $push: { transactions: transaction[0]._id } }, { session });
        yield user_model_1.User.findByIdAndUpdate(agent._id, { $push: { transactions: transaction[0]._id } }, { session });
        yield session.commitTransaction();
        return {
            u_Wallet: updateUserWallet,
            a_Wallet: updateAgentWallet,
            transaction: transaction[0],
        };
    }
    catch (error) {
        yield session.abortTransaction();
        throw error;
    }
    finally {
        session.endSession();
    }
});
const cashOut = (agentPhone, userPhone, amount) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    session.startTransaction();
    try {
        // step 0: user cannot transactioned between himself
        if (agentPhone === userPhone) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "You cannot transactioned between yourself");
        }
        // step 1: Agent find
        const agent = yield user_model_1.User.findOne({ phone: agentPhone });
        if (!agent) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Agent not found");
        }
        if (!agent.isVerified) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "You are not verified");
        }
        // Step 2: user find
        const user = yield user_model_1.User.findOne({ phone: userPhone });
        if (!user) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User not found");
        }
        if (user.role !== user_interface_1.Role.USER) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "You must be a user");
        }
        if (!user.isVerified) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "This user is not verified");
        }
        // step 3: find their wallet
        const agentWallet = yield wallet_model_1.Wallet.findById(agent.wallet);
        const userWallet = yield wallet_model_1.Wallet.findById(user.wallet);
        if (!userWallet) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User wallet is not found");
        }
        if ((userWallet === null || userWallet === void 0 ? void 0 : userWallet.status) === wallet_interface_1.WalletStatus.BLOCKED) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_ACCEPTABLE, "User is blocked. Please emailed the authority");
        }
        if ((agentWallet === null || agentWallet === void 0 ? void 0 : agentWallet.status) === wallet_interface_1.WalletStatus.BLOCKED) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_ACCEPTABLE, "Agent is blocked. Please emailed the authority");
        }
        if (!agentWallet) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Agent wallet is not found");
        }
        // step 4: check the transfer amount is valid or not
        if (!(0, checkValidTransfer_1.isValidTransfer)(amount, userWallet.balance)) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "User does have sufficient balance");
        }
        const updateUserWallet = yield wallet_model_1.Wallet.findByIdAndUpdate(userWallet._id, {
            $inc: { balance: -amount },
        }, { new: true, session });
        const updateAgentWallet = yield wallet_model_1.Wallet.findByIdAndUpdate(agentWallet._id, {
            $inc: { balance: amount },
        }, { new: true, session });
        // step 5: create transaction
        const transaction = yield transaction_model_1.Transaction.create([
            {
                from: user._id,
                to: agent._id,
                amount: amount,
                type: transaction_interface_1.TransactionType.CASH_OUT,
                status: transaction_interface_1.TransactionStatus.COMPLETED,
                initiator: agent._id,
            },
        ], { session });
        // step 6: save transaction id to their db
        yield user_model_1.User.findByIdAndUpdate(user._id, { $push: { transactions: transaction[0]._id } }, { session });
        yield user_model_1.User.findByIdAndUpdate(agent._id, { $push: { transactions: transaction[0]._id } }, { session });
        yield session.commitTransaction();
        return {
            u_Wallet: updateUserWallet,
            a_Wallet: updateAgentWallet,
            transaction: transaction[0],
        };
    }
    catch (error) {
        yield session.abortTransaction();
        throw error;
    }
    finally {
        session.endSession();
    }
});
exports.AgentService = {
    cashIn,
    cashOut
};
