"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidTransfer = void 0;
const isValidTransfer = (sendBalance, senderBalance) => {
    return sendBalance <= senderBalance;
};
exports.isValidTransfer = isValidTransfer;
