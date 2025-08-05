import { Types } from "mongoose";

export enum TransactionType{
    SEND="SEND",
    ADD="ADD",
    WITHDRAW="WITHDRAW",
    CASH_IN="CASH_IN",
    CASH_OUT="CASH_OUT"
}

export enum TransactionStatus{
    PENDING="PENDING",
    COMPLETED="COMPLETED",
    REVERSED="REVERSED"
}

export interface ITransaction{
    _id: Types.ObjectId,
    from?: Types.ObjectId,
    to?: Types.ObjectId,
    type: TransactionType,
    amount: Number,
    status: TransactionStatus,
    initiator: Types.ObjectId // who triggered the transaction
    fee?: number,
    commission?: number,
}