import AppError from "../../errorHelpers/AppError";
import { IUser, Role} from "./user.interface";
import { User } from "./user.model";
import httpStatus from "http-status-codes";
import bcryptjs from "bcryptjs";
import { envVars } from "../../config/env";
import { Wallet } from "../wallet/wallet.model";
import { WalletStatus } from "../wallet/wallet.interface";
import mongoose from "mongoose";
import { Transaction } from "../transaction/transaction.model";
import {
  TransactionStatus,
  TransactionType,
} from "../transaction/transaction.interface";
import { isValidTransfer } from "../../utils/checkValidTransfer";

const createUser = async (payload: Partial<IUser>) => {
  const { phone, password, role, ...rest } = payload;

  if (role && ![Role.USER, Role.AGENT].includes(role)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Invalid role! You can only register as USER or AGENT"
    );
  }

  const isUserExists = await User.findOne({ phone });

  if (isUserExists) {
    throw new AppError(httpStatus.BAD_REQUEST, "User Already Exits");
  }

  const hashedPassword = await bcryptjs.hash(
    password as string,
    Number(envVars.BCRYPT_SALT_ROUND)
  );

  // step 1: create user
  const user = await User.create({
    phone,
    role,
    password: hashedPassword,
    ...rest,
  });

  // step 2: create wallet
  if (user.role === Role.USER || user.role === Role.AGENT) {
    const wallet = await Wallet.create({
      userId: user._id,
      balance: 50,
      status: WalletStatus.ACTIVE,
    });
    // step-3: save wallet id to user's list

    user.wallet = wallet._id;
    await user.save();
  }

  const finalUser = await User.findById(user._id).populate("wallet").lean();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (finalUser) {
    delete (finalUser as any).password;
  }

  return finalUser;
};


const addMoney = async (bankAccount: string, phone: string, amount: number) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  // TODO: BANK ACCOUNT HANDLE

  try {
    // step 1: find user
    const user = await User.findOne({ phone });

    if (!user) {
      throw new AppError(httpStatus.NOT_FOUND, "User not found");
    }

    if (!user.isVerified) {
      throw new AppError(httpStatus.UNAUTHORIZED, "You are not verified");
    }

    const wallet = await Wallet.findById(user.wallet);

    if (!wallet) {
      throw new AppError(httpStatus.NOT_FOUND, "Wallet is not found");
    }

    if(wallet.status === WalletStatus.BLOCKED){
      throw new AppError(httpStatus.NOT_ACCEPTABLE, "Wallet is blocked");
    }

    // step 2: update wallet balance
    const updatedWallet = await Wallet.findByIdAndUpdate(
      wallet._id,
      {
        $inc: { balance: amount },
      },
      { new: true, session }
    );

    // step 3: create transaction
    const transaction = await Transaction.create(
      [
        {
          from: user._id,
          to: user._id,
          amount: amount,
          type: TransactionType.ADD,
          status: TransactionStatus.COMPLETED,
          initiator: user._id,
        },
      ],
      { session }
    );

    // step 4: save transaction id to user db
    await User.findByIdAndUpdate(
      user._id,
      { $push: { transactions: transaction[0]._id } },
      { session }
    );

    await session.commitTransaction();
    return {
      wallet: updatedWallet,
      transaction: transaction[0],
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const withdraw = async (agentNumber: string, phone: string, amount: number) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // step 0: user cannot transactioned between himself
    if(phone === agentNumber){
      throw new AppError(httpStatus.BAD_REQUEST, "You cannot transactioned between yourself");
    }

    // step 1: find user
    const user = await User.findOne({ phone });
    if (!user) {
      throw new AppError(httpStatus.NOT_FOUND, "User not found");
    }
    if (!user.isVerified) {
      throw new AppError(httpStatus.UNAUTHORIZED, "You are not verified");
    }

    // Step 2: agent find
    const agent = await User.findOne({ phone: agentNumber });
    if (!agent) {
      throw new AppError(httpStatus.NOT_FOUND, "Agent not found");
    }

    if (agent.role !== Role.AGENT) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "You cannot withdraw from this account. You are not an Agent"
      );
    }
    if (!agent.isVerified) {
      throw new AppError(httpStatus.UNAUTHORIZED, "This agent is not verified");
    }

    // step 3: Find their wallet
    const userWallet = await Wallet.findById(user.wallet);
    const agentWallet = await Wallet.findById(agent.wallet);

    if (!userWallet) {
      throw new AppError(httpStatus.NOT_FOUND, "User wallet is not found");
    }

    if(userWallet.status === WalletStatus.BLOCKED){
      throw new AppError(httpStatus.NOT_ACCEPTABLE, "User wallet is blocked");
    }

    if (!agentWallet) {
      throw new AppError(httpStatus.NOT_FOUND, "Agent wallet is not found");
    }

    if(agentWallet.status === WalletStatus.BLOCKED){
      throw new AppError(httpStatus.NOT_ACCEPTABLE, "Agent wallet is blocked");
    }

    // step 4: check balance is less than agent wallets balance
    if (!isValidTransfer(amount, agentWallet.balance)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Agent does have sufficient balance"
      );
    }

    const updatedUserWallet = await Wallet.findByIdAndUpdate(
      userWallet._id,
      {
        $inc: { balance: -amount },
      },
      { new: true, session }
    );

    const updatedAgentWallet = await Wallet.findByIdAndUpdate(
      agentWallet._id,
      {
        $inc: { balance: amount },
      },
      { new: true, session }
    );

    // step 5: create transaction
    const transaction = await Transaction.create(
      [
        {
          from: agent._id,
          to: user._id,
          amount: amount,
          type: TransactionType.WITHDRAW,
          status: TransactionStatus.COMPLETED,
          initiator: user._id,
        },
      ],
      { session }
    );

    // step 6: save transaction id to user and agent
    await User.findByIdAndUpdate(
      user._id,
      { $push: { transactions: transaction[0]._id } },
      { session }
    );

    await User.findByIdAndUpdate(
      agent._id,
      { $push: { transactions: transaction[0]._id } },
      { session }
    );

    await session.commitTransaction();

    return {
      u_Wallet: updatedUserWallet,
      a_Wallet: updatedAgentWallet,
      transaction: transaction[0],
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const sendMoney = async (toNumber: string, phone: string, amount: number) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
     // step 0: user cannot transactioned between himself
    if(phone === toNumber){
      throw new AppError(httpStatus.BAD_REQUEST, "You cannot transactioned between yourself");
    }

    // step 1: find user
    const user = await User.findOne({ phone });
    if (!user) {
      throw new AppError(httpStatus.NOT_FOUND, "User not found");
    }
    if (!user.isVerified) {
      throw new AppError(httpStatus.UNAUTHORIZED, "You are not verified");
    }

    // Step 2: To User find
    const toUser = await User.findOne({ phone: toNumber });
    if (!toUser) {
      throw new AppError(httpStatus.NOT_FOUND, "Receiver User not found");
    }

    if (toUser.role !== Role.USER) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "You cannot send money to agent. User must be User"
      );
    }

    if (!toUser.isVerified) {
      throw new AppError(httpStatus.UNAUTHORIZED, "Receiver User is not verified");
    }

    // step 3: Find their wallet
    const userWallet = await Wallet.findById(user.wallet);
    const toUserWallet = await Wallet.findById(toUser.wallet);

    if (!userWallet) {
      throw new AppError(httpStatus.NOT_FOUND, "User wallet is not found");
    }

    if(userWallet.status === WalletStatus.BLOCKED){
      throw new AppError(httpStatus.NOT_ACCEPTABLE, "User wallet is blocked");
    }

    if (!toUserWallet) {
      throw new AppError(httpStatus.NOT_FOUND, "Receiver wallet is not found");
    }

     if(toUserWallet.status === WalletStatus.BLOCKED){
      throw new AppError(httpStatus.NOT_ACCEPTABLE, "To User wallet is blocked");
    }



    // step 4: check balance is less than user wallets balance or not
    if (!isValidTransfer(amount, userWallet.balance)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "User Wallet does not have sufficient balance"
      );
    }

    const updatedUserWallet = await Wallet.findByIdAndUpdate(
      userWallet._id,
      {
        $inc: { balance: -amount },
      },
      { new: true, session }
    );

    const updatedToUserWallet = await Wallet.findByIdAndUpdate(
      toUserWallet._id,
      {
        $inc: { balance: amount },
      },
      { new: true, session }
    );

    // step 5: create transaction
    const transaction = await Transaction.create(
      [
        {
          from: user._id,
          to: toUser._id,
          amount: amount,
          type: TransactionType.SEND,
          status: TransactionStatus.COMPLETED,
          initiator: user._id,
        },
      ],
      { session }
    );

    // step 4: save transaction id to user and agent
    await User.findByIdAndUpdate(
      user._id,
      { $push: { transactions: transaction[0]._id } },
      { session }
    );

    await User.findByIdAndUpdate(
      toUser._id,
      { $push: { transactions: transaction[0]._id } },
      { session }
    );

    await session.commitTransaction();

    return {
      User_Wallet: updatedUserWallet,
      toUser_Wallet: updatedToUserWallet,
      transaction: transaction[0],
    };

  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};


const transaction = async (phone: string) => {
  const user = await User.findOne({phone}).populate({
    path:"transactions",
    populate:[
      {path:"from", select:"name phone"},
      { path: "to", select: "name phone" },
      { path: "initiator", select: "name phone" },
    ]
  })

  if(!user){
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  const transaction = user.transactions || []
  
  return {
    data: transaction,
    meta: {
      total: transaction.length,
    },
  };
};



export const UserService = {
  createUser,
  addMoney,
  withdraw,
  sendMoney,
  transaction
};
