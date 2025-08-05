import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { AdminService } from "./admin.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from 'http-status-codes'


const getAllUser = catchAsync(async( req:Request, res:Response)=>{
    const users= await AdminService.getAllUser();

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.OK,
        message:"All User Retrieve Successfully",
        data: users.data,
        meta: users.meta
    })
})

const getAllAgents = catchAsync(async( req:Request, res:Response)=>{
  // eslint-disable-next-line @typescript-eslint/no-inferrable-types
  const role='AGENT'
    const users= await AdminService.getAllUser(role);

    sendResponse(res,{
        success:true,
        statusCode: httpStatus.OK,
        message:"All Agents Retrieve Successfully",
        data: users.data,
        meta: users.meta
    })
})

const getAllAgentWallets= catchAsync(async (req: Request, res: Response) => {
    const result = await AdminService.getAllAgentWallets();

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "All agent wallets retrieved successfully",
      data: result,
    });
  })

const getAllAgentTransactions =  catchAsync(async (req: Request, res: Response) => {
    const result = await AdminService.getAllAgentTransactions();
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "All agent transactions retrieved successfully",
      data: result,
    });
  })

  const blockWallet= catchAsync(async (req: Request, res: Response) => {
    const phone = req.params.phone;
    const result = await AdminService.blockWallet(phone);
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Wallet blocked successfully",
      data: result,
    });
  })

  const unblockWallet = catchAsync(async (req: Request, res: Response) => {
    const phone = req.params.phone
    const result = await AdminService.unblockWallet(phone);
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Wallet unblocked successfully",
      data: result,
    });
  })



export const AdminControllers = {
    getAllUser,
    getAllAgents,
    getAllAgentWallets,
    getAllAgentTransactions,
    blockWallet,
    unblockWallet

}