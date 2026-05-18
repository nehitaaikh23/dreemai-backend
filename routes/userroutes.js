import express from "express"
import { auth } from "../middlewares/auth.js";
import { getUserCreations, getPublishCreations, toggleLikeCreations, getUserPlan } from "../controllers/usercontroller.js";

const userRouter = express.Router();

userRouter.get('/my-creations', auth, getUserCreations);

userRouter.get('/user-plan', auth, getUserPlan);

userRouter.get('/published-creations', auth, getPublishCreations);

userRouter.post('/toggle-likes', auth, toggleLikeCreations)

export default userRouter;