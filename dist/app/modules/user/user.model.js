"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = require("mongoose");
const user_interface_1 = require("./user.interface");
const userSchema = new mongoose_1.Schema({
    name: { type: String, require: true },
    email: { type: String },
    phone: {
        type: String,
        required: true,
        unique: true,
        validate: {
            validator: (v) => {
                return /^\+?[0-9]{10,15}$/.test(v);
            },
            message: (props) => `${props.value} is not a valid phone number!`,
        },
    }, // mandatory
    password: { type: String, required: true }, // mandatory
    nidNumber: { type: String },
    presentAddress: { type: String },
    permanentAddress: { type: String },
    role: {
        type: String,
        enum: Object.values(user_interface_1.Role),
        default: user_interface_1.Role.USER,
    },
    status: {
        type: String,
        enum: Object.values(user_interface_1.Status),
        default: user_interface_1.Status.PENDING,
    },
    picture: { type: String },
    isVerified: { type: Boolean, default: false }, // can be verified after NID verification
    transactions: [{
            type: mongoose_1.Schema.Types.ObjectId,
            ref: "Transaction",
        }],
    wallet: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Wallet"
    }
}, {
    timestamps: true,
    versionKey: false,
});
exports.User = (0, mongoose_1.model)("User", userSchema);
