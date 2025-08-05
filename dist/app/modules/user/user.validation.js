"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserZodSchema = exports.createUserZodSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const user_interface_1 = require("./user.interface");
exports.createUserZodSchema = zod_1.default.object({
    name: zod_1.default.string({ message: "Name is required" }),
    email: zod_1.default.string().email("Invalid email format").optional(),
    phone: zod_1.default.string().regex(/^\+?[0-9]{10,15}$/, "Invalid phone number format"),
    password: zod_1.default.string({ message: "Password is required" }),
    nidNumber: zod_1.default.string().optional(),
    presentAddress: zod_1.default.string().optional(),
    permanentAddress: zod_1.default.string().optional(),
    role: zod_1.default.enum(Object.values(user_interface_1.Role)).optional(),
    status: zod_1.default.enum(Object.values(user_interface_1.Status)).optional(),
    picture: zod_1.default.string().url("Invalid URL format").optional(),
    isVerified: zod_1.default.boolean().optional(),
    transactions: zod_1.default.array(zod_1.default.string()).optional(),
    wallet: zod_1.default.string().optional(),
});
exports.updateUserZodSchema = zod_1.default.object({
    name: zod_1.default.string().optional(),
    email: zod_1.default.string().email("Invalid email format").optional(),
    password: zod_1.default.string().optional(),
    nidNumber: zod_1.default.string().optional(),
    presentAddress: zod_1.default.string().optional(),
    permanentAddress: zod_1.default.string().optional(),
    role: zod_1.default.enum(Object.values(user_interface_1.Role)).optional(),
    status: zod_1.default.enum(Object.values(user_interface_1.Status)).optional(),
    picture: zod_1.default.string().url("Invalid URL format").optional(),
    isVerified: zod_1.default.boolean().optional(),
    transactions: zod_1.default.array(zod_1.default.string()).optional(),
    wallet: zod_1.default.string().optional(),
});
