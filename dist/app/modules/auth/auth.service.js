"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthServices = void 0;
const AppError_1 = __importDefault(require("../../errorHelpers/AppError"));
const user_interface_1 = require("../user/user.interface");
const user_model_1 = require("../user/user.model");
const http_status_codes_1 = __importDefault(require("http-status-codes"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const userToken_1 = require("../../utils/userToken");
const credentialLogin = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const { phone, password } = payload;
    const isUserExits = yield user_model_1.User.findOne({ phone });
    if (!isUserExits) {
        throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "Phone number does not exits. Please Register Before Login");
    }
    const isPasswordMatched = yield bcryptjs_1.default.compare(password, isUserExits.password);
    if (!isPasswordMatched) {
        throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "Incorrect Password");
    }
    const userToken = (0, userToken_1.createUserToken)(isUserExits);
    // delete isUserExit.password;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _a = isUserExits.toObject(), { password: pass } = _a, res = __rest(_a, ["password"]);
    return {
        accessToken: userToken.accessToken,
        refreshToken: userToken.refreshToken,
        user: res,
    };
});
const verifyUserWithNid = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const { nidNumber, phone } = payload;
    if (!nidNumber || !phone) {
        throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "Phone and NID are required");
    }
    const isUserExists = yield user_model_1.User.findOne({ phone });
    if (!isUserExists) {
        throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "User Already Exits");
    }
    if (isUserExists.status === user_interface_1.Status.SUSPEND) {
        throw new AppError_1.default(http_status_codes_1.default.BAD_REQUEST, "You are suspended. Please contact to main office");
    }
    isUserExists.nidNumber = nidNumber;
    isUserExists.isVerified = true;
    isUserExists.status = user_interface_1.Status.ACTIVE;
    yield isUserExists.save();
    return {
        user: isUserExists
    };
});
exports.AuthServices = {
    credentialLogin,
    verifyUserWithNid
};
