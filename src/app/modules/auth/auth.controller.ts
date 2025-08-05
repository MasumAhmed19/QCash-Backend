import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from 'http-status-codes'
import { AuthServices } from "./auth.service";

const credentialLogin = catchAsync( async (req:Request, res:Response)=>{

    const user = await AuthServices.credentialLogin(req.body)

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.OK,
        message:"Login Success",
        data:user
    })
})


const verifyUserWithNid = catchAsync( async (req:Request, res:Response)=>{

    const user = await AuthServices.verifyUserWithNid(req.body)

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.OK,
        message:"Verified successfully",
        data:user
    })
})


export const AuthControllers = {
    credentialLogin,
    verifyUserWithNid
}