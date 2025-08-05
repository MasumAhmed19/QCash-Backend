import z from "zod";
import { Role, Status } from "./user.interface";

export const createUserZodSchema = z.object({
  name: z.string({ message: "Name is required" }),
  email: z.string().email("Invalid email format").optional(),
  phone: z.string().regex(/^\+?[0-9]{10,15}$/, "Invalid phone number format"),
  password: z.string({ message: "Password is required" }),
  nidNumber: z.string().optional(),
  presentAddress: z.string().optional(),
  permanentAddress: z.string().optional(),
  role: z.enum(Object.values(Role) as [string]).optional(), 
  status: z.enum(Object.values(Status) as [string]).optional(), 
  picture: z.string().url("Invalid URL format").optional(),
  isVerified: z.boolean().optional(),
  transactions: z.array(z.string()).optional(), 
  wallet: z.string().optional(), 
});


export const updateUserZodSchema = z.object({
  name: z.string().optional(),
  email: z.string().email("Invalid email format").optional(),
  password: z.string().optional(),
  nidNumber: z.string().optional(),
  presentAddress: z.string().optional(),
  permanentAddress: z.string().optional(),
  role: z.enum(Object.values(Role) as [string, ...string[]]).optional(),
  status: z.enum(Object.values(Status) as [string, ...string[]]).optional(),
  picture: z.string().url("Invalid URL format").optional(),
  isVerified: z.boolean().optional(),
  transactions: z.array(z.string()).optional(),
  wallet: z.string().optional(),
});



