import z from "zod"


const addMoneyZod = z.object({
    amount: z.number().positive("Amount must be positive")
})

const withdrawZod = z.object({
  agentNumber: z.string().min(11, "Agent number is required"),
  amount: z.number().positive('Amount must be positive')
});

const sendMoneyZod = z.object({
  toNumber: z.string().min(11, "User number is required"),
  amount: z.number().positive('Amount must be positive')
});

const cashInZod = z.object({
  userPhone: z.string().min(11, "User number is required"),
  amount: z.number().positive('Amount must be positive')
});

const cashOutZod = z.object({
  userPhone: z.string().min(11, "User number is required"),
  amount: z.number().positive('Amount must be positive')
});

export const WalletValidations = {
    addMoneyZod,
    withdrawZod,
    sendMoneyZod,
    cashInZod,
    cashOutZod
}