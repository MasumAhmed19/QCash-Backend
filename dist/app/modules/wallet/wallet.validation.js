"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletValidations = void 0;
const zod_1 = __importDefault(require("zod"));
const addMoneyZod = zod_1.default.object({
    amount: zod_1.default.number().positive("Amount must be positive")
});
const withdrawZod = zod_1.default.object({
    agentNumber: zod_1.default.string().min(11, "Agent number is required"),
    amount: zod_1.default.number().positive('Amount must be positive')
});
const sendMoneyZod = zod_1.default.object({
    toNumber: zod_1.default.string().min(11, "User number is required"),
    amount: zod_1.default.number().positive('Amount must be positive')
});
const cashInZod = zod_1.default.object({
    userPhone: zod_1.default.string().min(11, "User number is required"),
    amount: zod_1.default.number().positive('Amount must be positive')
});
const cashOutZod = zod_1.default.object({
    userPhone: zod_1.default.string().min(11, "User number is required"),
    amount: zod_1.default.number().positive('Amount must be positive')
});
exports.WalletValidations = {
    addMoneyZod,
    withdrawZod,
    sendMoneyZod,
    cashInZod,
    cashOutZod
};
