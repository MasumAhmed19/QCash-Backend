import { Router } from "express";
import { UserRoutes } from "../modules/user/user.routes";

export const router = Router();

const moduleRoutes = [
    {
        path:'/user',
        route: UserRoutes
    }
    //,{
    //     path:'/agent',
    //     route:'TODO:AGENT'
    // }
]


moduleRoutes.forEach((route)=>{
    router.use(route.path, route.route)
})