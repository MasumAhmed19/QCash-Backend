import httpStatus from "http-status-codes";
import { User } from "../user/user.model";
import AppError from "../../errorHelpers/AppError";
import { Role } from "../user/user.interface";
import mongoose from "mongoose";
import { Wallet } from "../wallet/wallet.model";
import { isValidTransfer } from "../../utils/checkValidTransfer";
import { Transaction } from "../transaction/transaction.model";
import {
  TransactionStatus,
  TransactionType,
} from "../transaction/transaction.interface";
import { WalletStatus } from "../wallet/wallet.interface";

const cashIn = async (
  agentPhone: string,
  userPhone: string,
  amount: number
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // step 0: user cannot transactioned between himself
    if(agentPhone === userPhone){
      throw new AppError(httpStatus.BAD_REQUEST, "You cannot transactioned between yourself");
    }

    // step 1: Agent find
    const agent = await User.findOne({ phone: agentPhone });
    if (!agent) {
      throw new AppError(httpStatus.NOT_FOUND, "Agent not found");
    }
    if (!agent.isVerified) {
      throw new AppError(httpStatus.UNAUTHORIZED, "You are not verified");
    }

    // Step 2: user find
    const user = await User.findOne({ phone: userPhone });
    if (!user) {
      throw new AppError(httpStatus.NOT_FOUND, "User not found");
    }
    if (user.role !== Role.USER) {
      throw new AppError(httpStatus.UNAUTHORIZED, "You must be a user");
    }
    if (!user.isVerified) {
      throw new AppError(httpStatus.UNAUTHORIZED, "This user is not verified");
    }

    // step 3: find their wallet
    const agentWallet = await Wallet.findById(agent.wallet);
    const userWallet = await Wallet.findById(user.wallet);

    if (!userWallet) {
      throw new AppError(httpStatus.NOT_FOUND, "User wallet is not found");
    }
    if(userWallet.status === WalletStatus.BLOCKED){
        throw new AppError(httpStatus.NOT_ACCEPTABLE, "User is blocked. Please emailed the authority");
    }
    if (!agentWallet) {
      throw new AppError(httpStatus.NOT_FOUND, "Agent wallet is not found");
    }
    
      if(agentWallet.status === WalletStatus.BLOCKED){
          throw new AppError(httpStatus.NOT_ACCEPTABLE, "Agent is blocked. Please emailed the authority");
      }

    // step 4: check the transfer amount is valid or not
    if (!isValidTransfer(amount, agentWallet.balance)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Agent does have sufficient balance"
      );
    }

    const updateUserWallet = await Wallet.findByIdAndUpdate(
      userWallet._id,
      {
        $inc: { balance: amount },
      },
      { new: true, session }
    );

    const updateAgentWallet = await Wallet.findByIdAndUpdate(
      agentWallet._id,
      {
        $inc: { balance: -amount },
      },
      { new: true, session }
    );

    // step 5: create transaction

    const transaction = await Transaction.create([
      {
        from: agent._id,
        to: user._id,
        amount: amount,
        type: TransactionType.CASH_IN,
        status: TransactionStatus.COMPLETED,
        initiator: agent._id,
      },
    ], {session});

    // step 6: save transaction id to their db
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
      u_Wallet: updateUserWallet,
      a_Wallet: updateAgentWallet,
      transaction: transaction[0],
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const cashOut = async (
  agentPhone: string,
  userPhone: string,
  amount: number
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // step 0: user cannot transactioned between himself
    if(agentPhone === userPhone){
      throw new AppError(httpStatus.BAD_REQUEST, "You cannot transactioned between yourself");
    }


    // step 1: Agent find
    const agent = await User.findOne({ phone: agentPhone });
    if (!agent) {
      throw new AppError(httpStatus.NOT_FOUND, "Agent not found");
    }
    if (!agent.isVerified) {
      throw new AppError(httpStatus.UNAUTHORIZED, "You are not verified");
    }

    // Step 2: user find
    const user = await User.findOne({ phone: userPhone });
    if (!user) {
      throw new AppError(httpStatus.NOT_FOUND, "User not found");
    }
    if (user.role !== Role.USER) {
      throw new AppError(httpStatus.UNAUTHORIZED, "You must be a user");
    }
    if (!user.isVerified) {
      throw new AppError(httpStatus.UNAUTHORIZED, "This user is not verified");
    }

    // step 3: find their wallet
    const agentWallet = await Wallet.findById(agent.wallet);
    const userWallet = await Wallet.findById(user.wallet);

    if (!userWallet) {
      throw new AppError(httpStatus.NOT_FOUND, "User wallet is not found");
    }
    if(userWallet?.status === WalletStatus.BLOCKED){
        throw new AppError(httpStatus.NOT_ACCEPTABLE, "User is blocked. Please emailed the authority");
    }

    if(agentWallet?.status === WalletStatus.BLOCKED){
        throw new AppError(httpStatus.NOT_ACCEPTABLE, "Agent is blocked. Please emailed the authority");
    }
    if (!agentWallet) {
      throw new AppError(httpStatus.NOT_FOUND, "Agent wallet is not found");
    }

    // step 4: check the transfer amount is valid or not
    if (!isValidTransfer(amount, userWallet.balance)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "User does have sufficient balance"
      );
    }

    const updateUserWallet = await Wallet.findByIdAndUpdate(
      userWallet._id,
      {
        $inc: { balance: -amount },
      },
      { new: true, session }
    );

    const updateAgentWallet = await Wallet.findByIdAndUpdate(
      agentWallet._id,
      {
        $inc: { balance: amount },
      },
      { new: true, session }
    );

    // step 5: create transaction

    const transaction = await Transaction.create([
      {
        from: user._id,
        to: agent._id,
        amount: amount,
        type: TransactionType.CASH_OUT,
        status: TransactionStatus.COMPLETED,
        initiator: agent._id,
      },
    ], {session});

    // step 6: save transaction id to their db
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
      u_Wallet: updateUserWallet,
      a_Wallet: updateAgentWallet,
      transaction: transaction[0],
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};


export const AgentService = {
  cashIn,
  cashOut
};
