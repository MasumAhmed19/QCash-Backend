import { Types } from "mongoose";

export enum Role{
    SUPER_ADMIN="SUPER_ADMIN",
    ADMIN="ADMIN",
    USER="USER",
    AGENT="AGENT"
}

export enum Status{
    ACTIVE="ACTIVE",
    SUSPEND="SUSPEND",
    PENDING="PENDING",
}

export interface IUser {
    _id?:Types.ObjectId,
    name: string,
    email?: string,
    phone: string, // mandatory - for login
    presentAddress?: string,
    permanentAddress?: string,
    nidNumber?: string,
    password: string, // mandatory
    picture?:string
    role: Role,
    status: Status,
    isVerified?: boolean, // can be verified after NID verification
    transactions?: Types.ObjectId[],
    wallet?: Types.ObjectId
}