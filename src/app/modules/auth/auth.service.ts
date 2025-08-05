import AppError from "../../errorHelpers/AppError";
import { IUser, Status } from "../user/user.interface";
import { User } from "../user/user.model";
import httpStatus from "http-status-codes";
import bcryptjs from "bcryptjs";
import { createUserToken } from "../../utils/userToken";

const credentialLogin = async (payload: Partial<IUser>) => {
  const { phone, password } = payload;

  const isUserExits = await User.findOne({ phone });

  if (!isUserExits) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Phone number does not exits. Please Register Before Login"
    );
  }

  const isPasswordMatched = await bcryptjs.compare(
    password as string,
    isUserExits.password
  );

  if (!isPasswordMatched) {
    throw new AppError(httpStatus.BAD_REQUEST, "Incorrect Password");
  }

  const userToken = createUserToken(isUserExits);

  // delete isUserExit.password;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: pass, ...res } = isUserExits.toObject();

  return {
    accessToken: userToken.accessToken,
    refreshToken: userToken.refreshToken,
    user: res,
  };
};


const verifyUserWithNid = async(payload:Partial<IUser>)=>{
    const {nidNumber, phone} = payload;
    if(!nidNumber || !phone){
        throw new AppError(httpStatus.BAD_REQUEST, "Phone and NID are required")
    }

    const isUserExists = await User.findOne({phone});

    if(!isUserExists){
        throw new AppError(httpStatus.BAD_REQUEST, "User Already Exits");
    }

    if(isUserExists.status === Status.SUSPEND){
        throw new AppError(httpStatus.BAD_REQUEST, "You are suspended. Please contact to main office")
    }

    isUserExists.nidNumber = nidNumber;
    isUserExists.isVerified = true;
    isUserExists.status = Status.ACTIVE;
    await isUserExists.save();

    return{
        user: isUserExists
    }


}


export const AuthServices = {
  credentialLogin,
  verifyUserWithNid
};
