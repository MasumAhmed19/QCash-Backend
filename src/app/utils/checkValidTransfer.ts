export const isValidTransfer = (sendBalance:number, senderBalance:number) => {
    return sendBalance <= senderBalance ;
}