export const isValidTransfer = (sendBalance:Number, senderBalance:Number) => {
    return sendBalance <= senderBalance ;
}