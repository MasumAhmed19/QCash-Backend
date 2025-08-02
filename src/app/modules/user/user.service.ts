import AppError from "../../errorHelpers/AppError";
import { IUser } from "./user.interface";
import { User } from "./user.model";
import httpStatus from 'http-status-codes'
import bcryptjs from 'bcryptjs'
import { envVars } from "../../config/env";


const createUser = async(payload:Partial<IUser>)=>{
    const {phone, password, ...rest} = payload;

    const isUserExists = await User.findOne({phone});

    if(isUserExists){
        throw new AppError(httpStatus.BAD_REQUEST, "User Already Exits");
    }

    const hashedPassword = await bcryptjs.hash(password as string, Number(envVars.BCRYPT_SALT_ROUND));

    const user = await User.create({
        phone,
        password: hashedPassword,
        ...rest
    })

    return user;
}


export const UserService = {
    createUser,
}