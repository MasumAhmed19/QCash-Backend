import {  Request, Response } from "express";
import httpStatus from 'http-status-codes'
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AgentService } from "./agent.service";



const cashIn = catchAsync(async( req:Request, res:Response)=>{
    const {phone:agentPhone} = req.user;

    const {userPhone, amount} = req.body

    const result= await AgentService.cashIn(agentPhone, userPhone, amount);

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.CREATED,
        message: `${amount} cashed in Successfully`,
        data: result
    })
})


const cashOut = catchAsync(async( req:Request, res:Response)=>{
    const {phone:agentPhone} = req.user;
    
    const {userPhone, amount} = req.body

    const result= await AgentService.cashOut(agentPhone, userPhone, amount);

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.CREATED,
        message:`${amount} cashed out Successfully`,
        data: result
    })
})



export const AgentControllers = {
    cashIn,
    cashOut
}