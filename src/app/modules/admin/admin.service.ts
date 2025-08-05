import AppError from "../../errorHelpers/AppError";
import { Transaction } from "../transaction/transaction.model";
import { Role } from "../user/user.interface";
import { User } from "../user/user.model";
import { WalletStatus } from "../wallet/wallet.interface";
import { Wallet } from "../wallet/wallet.model";
import httpStatus from 'http-status-codes'


const getAllUser = async (role='USER') => {

  const users = await User.find({role:role});
  const totalUsers = users.length;
  return {
    data: users,
    meta: {
      total: totalUsers,
    },
  };
};

const getAllAgentWallets =  async () => {
    const agents = await User.find({ role: Role.AGENT }).populate("wallet");
    
    return agents.map(agent => ({
      agentId: agent._id,
      name: agent.name,
      phone: agent.phone,
      wallet: agent.wallet,
    }));
  }

   const getAllAgentTransactions = async () => {
    const agents = await User.find({ role: Role.AGENT }).select("_id");
    const agentIds = agents.map(agent => agent._id);

    const transactions = await Transaction.find({
      $or: [
        { from: { $in: agentIds } },
        { to: { $in: agentIds } },
      ],
    })
    .populate("from", "name phone role")
    .populate("to", "name phone role")
    .sort({ createdAt: -1 });

    return transactions;
  }

  const blockWallet= async (phone: string) => {
    const user = await User.findOne({phone})
    if(!user){
      throw new AppError(httpStatus.NOT_FOUND, "User not found");

    }
    const wallet = await Wallet.findByIdAndUpdate(
      user.wallet,
      { status: WalletStatus.BLOCKED },
      { new: true }
    );
    if (!wallet) {
      throw new AppError(httpStatus.NOT_FOUND, "Wallet not found");
    }
    return wallet;
  }

  const unblockWallet=  async (phone: string) => {
    const user = await User.findOne({phone})
    if(!user){
      throw new AppError(httpStatus.NOT_FOUND, "User not found");

    }
    const wallet = await Wallet.findByIdAndUpdate(
      user.wallet,
      { status: WalletStatus.ACTIVE },
      { new: true }
    );
    if (!wallet) {
      throw new AppError(httpStatus.NOT_FOUND, "Wallet not found");
    }
    return wallet;
  }


export const AdminService = {
  getAllUser,
  getAllAgentWallets,
  getAllAgentTransactions,
  blockWallet,
  unblockWallet
};
