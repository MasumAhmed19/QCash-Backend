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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const AppError_1 = __importDefault(require("../../errorHelpers/AppError"));
const user_interface_1 = require("./user.interface");
const user_model_1 = require("./user.model");
const http_status_codes_1 = __importDefault(require("http-status-codes"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const env_1 = require("../../config/env");
const wallet_model_1 = require("../wallet/wallet.model");
const wallet_interface_1 = require("../wallet/wallet.interface");
const mongoose_1 = __importDefault(require("mongoose"));
const transaction_model_1 = require("../transaction/transaction.model");
const transaction_interface_1 = require("../transaction/transaction.interface");
const checkValidTransfer_1 = require("../../utils/checkValidTransfer");
const createUser = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const { phone, password, role } = payload, rest = __rest(payload, ["phone", "password", "role"]);
    if (role && ![user_interface_1.Role.USER, user_interface_1.Role.AGENT].includes(role)) {
        throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "Invalid role! You can only register as USER or AGENT");
    }
    const isUserExists = yield user_model_1.User.findOne({ phone });
    if (isUserExists) {
        throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "User Already Exits");
    }
    const hashedPassword = yield bcryptjs_1.default.hash(password, Number(env_1.envVars.BCRYPT_SALT_ROUND));
    // step 1: create user
    const user = yield user_model_1.User.create(Object.assign({ phone,
        role, password: hashedPassword }, rest));
    // step 2: create wallet
    if (user.role === user_interface_1.Role.USER || user.role === user_interface_1.Role.AGENT) {
        const wallet = yield wallet_model_1.Wallet.create({
            userId: user._id,
            balance: 50,
            status: wallet_interface_1.WalletStatus.ACTIVE,
        });
        // step-3: save wallet id to user's list
        user.wallet = wallet._id;
        yield user.save();
    }
    const finalUser = yield user_model_1.User.findById(user._id).populate("wallet").lean();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (finalUser) {
        delete finalUser.password;
    }
    return finalUser;
});
const addMoney = (bankAccount, phone, amount) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    session.startTransaction();
    // TODO: BANK ACCOUNT HANDLE
    try {
        // step 1: find user
        const user = yield user_model_1.User.findOne({ phone });
        if (!user) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User not found");
        }
        if (!user.isVerified) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "You are not verified");
        }
        const wallet = yield wallet_model_1.Wallet.findById(user.wallet);
        if (!wallet) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Wallet is not found");
        }
        if (wallet.status === wallet_interface_1.WalletStatus.BLOCKED) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_ACCEPTABLE, "Wallet is blocked");
        }
        // step 2: update wallet balance
        const updatedWallet = yield wallet_model_1.Wallet.findByIdAndUpdate(wallet._id, {
            $inc: { balance: amount },
        }, { new: true, session });
        // step 3: create transaction
        const transaction = yield transaction_model_1.Transaction.create([
            {
                from: user._id,
                to: user._id,
                amount: amount,
                type: transaction_interface_1.TransactionType.ADD,
                status: transaction_interface_1.TransactionStatus.COMPLETED,
                initiator: user._id,
            },
        ], { session });
        // step 4: save transaction id to user db
        yield user_model_1.User.findByIdAndUpdate(user._id, { $push: { transactions: transaction[0]._id } }, { session });
        yield session.commitTransaction();
        return {
            wallet: updatedWallet,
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
const withdraw = (agentNumber, phone, amount) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    session.startTransaction();
    try {
        // step 0: user cannot transactioned between himself
        if (phone === agentNumber) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "You cannot transactioned between yourself");
        }
        // step 1: find user
        const user = yield user_model_1.User.findOne({ phone });
        if (!user) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User not found");
        }
        if (!user.isVerified) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "You are not verified");
        }
        // Step 2: agent find
        const agent = yield user_model_1.User.findOne({ phone: agentNumber });
        if (!agent) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Agent not found");
        }
        if (agent.role !== user_interface_1.Role.AGENT) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "You cannot withdraw from this account. You are not an Agent");
        }
        if (!agent.isVerified) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "This agent is not verified");
        }
        // step 3: Find their wallet
        const userWallet = yield wallet_model_1.Wallet.findById(user.wallet);
        const agentWallet = yield wallet_model_1.Wallet.findById(agent.wallet);
        if (!userWallet) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User wallet is not found");
        }
        if (userWallet.status === wallet_interface_1.WalletStatus.BLOCKED) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_ACCEPTABLE, "User wallet is blocked");
        }
        if (!agentWallet) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Agent wallet is not found");
        }
        if (agentWallet.status === wallet_interface_1.WalletStatus.BLOCKED) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_ACCEPTABLE, "Agent wallet is blocked");
        }
        // step 4: check balance is less than agent wallets balance
        if (!(0, checkValidTransfer_1.isValidTransfer)(amount, agentWallet.balance)) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "Agent does have sufficient balance");
        }
        const updatedUserWallet = yield wallet_model_1.Wallet.findByIdAndUpdate(userWallet._id, {
            $inc: { balance: -amount },
        }, { new: true, session });
        const updatedAgentWallet = yield wallet_model_1.Wallet.findByIdAndUpdate(agentWallet._id, {
            $inc: { balance: amount },
        }, { new: true, session });
        // step 5: create transaction
        const transaction = yield transaction_model_1.Transaction.create([
            {
                from: agent._id,
                to: user._id,
                amount: amount,
                type: transaction_interface_1.TransactionType.WITHDRAW,
                status: transaction_interface_1.TransactionStatus.COMPLETED,
                initiator: user._id,
            },
        ], { session });
        // step 6: save transaction id to user and agent
        yield user_model_1.User.findByIdAndUpdate(user._id, { $push: { transactions: transaction[0]._id } }, { session });
        yield user_model_1.User.findByIdAndUpdate(agent._id, { $push: { transactions: transaction[0]._id } }, { session });
        yield session.commitTransaction();
        return {
            u_Wallet: updatedUserWallet,
            a_Wallet: updatedAgentWallet,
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
const sendMoney = (toNumber, phone, amount) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    session.startTransaction();
    try {
        // step 0: user cannot transactioned between himself
        if (phone === toNumber) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "You cannot transactioned between yourself");
        }
        // step 1: find user
        const user = yield user_model_1.User.findOne({ phone });
        if (!user) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User not found");
        }
        if (!user.isVerified) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "You are not verified");
        }
        // Step 2: To User find
        const toUser = yield user_model_1.User.findOne({ phone: toNumber });
        if (!toUser) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Receiver User not found");
        }
        if (toUser.role !== user_interface_1.Role.USER) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "You cannot send money to agent. User must be User");
        }
        if (!toUser.isVerified) {
            throw new AppError_1.default(http_status_codes_1.default.UNAUTHORIZED, "Receiver User is not verified");
        }
        // step 3: Find their wallet
        const userWallet = yield wallet_model_1.Wallet.findById(user.wallet);
        const toUserWallet = yield wallet_model_1.Wallet.findById(toUser.wallet);
        if (!userWallet) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User wallet is not found");
        }
        if (userWallet.status === wallet_interface_1.WalletStatus.BLOCKED) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_ACCEPTABLE, "User wallet is blocked");
        }
        if (!toUserWallet) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Receiver wallet is not found");
        }
        if (toUserWallet.status === wallet_interface_1.WalletStatus.BLOCKED) {
            throw new AppError_1.default(http_status_codes_1.default.NOT_ACCEPTABLE, "To User wallet is blocked");
        }
        // step 4: check balance is less than user wallets balance or not
        if (!(0, checkValidTransfer_1.isValidTransfer)(amount, userWallet.balance)) {
            throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "User Wallet does not have sufficient balance");
        }
        const updatedUserWallet = yield wallet_model_1.Wallet.findByIdAndUpdate(userWallet._id, {
            $inc: { balance: -amount },
        }, { new: true, session });
        const updatedToUserWallet = yield wallet_model_1.Wallet.findByIdAndUpdate(toUserWallet._id, {
            $inc: { balance: amount },
        }, { new: true, session });
        // step 5: create transaction
        const transaction = yield transaction_model_1.Transaction.create([
            {
                from: user._id,
                to: toUser._id,
                amount: amount,
                type: transaction_interface_1.TransactionType.SEND,
                status: transaction_interface_1.TransactionStatus.COMPLETED,
                initiator: user._id,
            },
        ], { session });
        // step 4: save transaction id to user and agent
        yield user_model_1.User.findByIdAndUpdate(user._id, { $push: { transactions: transaction[0]._id } }, { session });
        yield user_model_1.User.findByIdAndUpdate(toUser._id, { $push: { transactions: transaction[0]._id } }, { session });
        yield session.commitTransaction();
        return {
            User_Wallet: updatedUserWallet,
            toUser_Wallet: updatedToUserWallet,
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
const transaction = (phone) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findOne({ phone }).populate({
        path: "transactions",
        populate: [
            { path: "from", select: "name phone" },
            { path: "to", select: "name phone" },
            { path: "initiator", select: "name phone" },
        ]
    });
    if (!user) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "User not found");
    }
    const transaction = user.transactions || [];
    return {
        data: transaction,
        meta: {
            total: transaction.length,
        },
    };
});
exports.UserService = {
    createUser,
    addMoney,
    withdraw,
    sendMoney,
    transaction
};
