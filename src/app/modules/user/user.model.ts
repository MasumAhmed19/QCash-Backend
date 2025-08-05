import { model, Schema } from "mongoose";
import { IUser, Role, Status } from "./user.interface";

const userSchema = new Schema<IUser>(
  {
    name: { type: String, require: true },
    email: { type: String },
    phone: {
      type: String,
      required: true,
      unique: true,
      validate: {
        validator: (v: string) => {
          return /^\+?[0-9]{10,15}$/.test(v);
        },
        message: (props) => `${props.value} is not a valid phone number!`,
      },
    }, // mandatory
    password: { type: String, required: true }, // mandatory
    nidNumber: {type: String},
    presentAddress: {type: String},
    permanentAddress: {type: String},
    role: {
      type: String,
      enum: Object.values(Role),
      default: Role.USER,
    },
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.PENDING,
    },
    picture: { type: String },
    isVerified: { type: Boolean, default: false }, // can be verified after NID verification
    transactions: [{
      type: Schema.Types.ObjectId,
      ref: "Transaction",
    }],
    wallet:{
      type:Schema.Types.ObjectId,
      ref:"Wallet"
    }
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const User = model<IUser>("User", userSchema);
