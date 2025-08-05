import {  Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { UserService } from "./user.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from 'http-status-codes'
import { User } from "./user.model";



const createUser = catchAsync(async( req:Request, res:Response)=>{
    const user= await UserService.createUser(req.body);

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.CREATED,
        message:"User Created Successfully",
        data: user
    })
})

const getAllUser = catchAsync(async( req:Request, res:Response)=>{
    const users= await UserService.getAllUser();

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.OK,
        message:"All User Retrieve Successfully",
        data: users.data,
        meta: users.meta
    })
})


const addMoney = catchAsync(async ( req:Request, res:Response)=>{
    const {bankAccount,amount} = req.body;
    const {phone} = req.user
    const result = await UserService.addMoney(bankAccount, phone, amount)

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.OK,
        message:"Money added successfully",
        data: result
    })
})

const withdraw = catchAsync(async ( req:Request, res:Response)=>{

    const {agentNumber,amount} = req.body;
    const {phone} = req.user

    const result = await UserService.withdraw(agentNumber, phone, amount)

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.OK,
        message:"Money withdraw successfully",
        data: result
    })
})

const sendMoney = catchAsync(async ( req:Request, res:Response)=>{

    const {toNumber,amount} = req.body;
    const {phone} = req.user

    const result = await UserService.sendMoney(toNumber, phone, amount)

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.OK,
        message:"Money withdraw successfully",
        data: result
    })
})

const transaction = catchAsync(async (req: Request, res: Response)=>{
    const {phone, role} = req.user;

    const result = await UserService.transaction(phone)
    
     sendResponse(res,{
        success:true,
        statusCode: httpStatus.OK,
        message:`${role}'s Transaction history retrieve`,
        data: result.data,
        meta: result.meta
    })
})


export const UserControllers = {
    createUser,
    getAllUser,
    addMoney,
    withdraw,
    sendMoney,
    transaction
}