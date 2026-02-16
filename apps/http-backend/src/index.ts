import express from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@repo/backend-common/config";
import { middleware } from "./middleware";
import { CreateUserSchema, SignInSchema, CreateRoomSchema } from "@repo/common/types";
import { prismaClient } from "@repo/db/client";

const app = express();
app.use(express.json());
//add hashed password 
app.post("/signup", async (req, res) => {

  const parsedData = CreateUserSchema.safeParse(req.body);
  if (!parsedData.success) {
    res.json({
      message: "incorrect inputs"
    })
    return;
  }
  try {
    const user = await prismaClient.user.create({
      data: {
        email: parsedData.data.username,
        password: parsedData.data.password,
        name: parsedData.data.name
      }

    })
    res.json({
      userId: user.id
    })
  } catch (e) {
    res.status(411).json({
      message: "user already exists with this username"
    })
  }
})
// compare hash pw
app.post("/signin", async (req, res) => {

  const parsedData = SignInSchema.safeParse(req.body);
  if (!parsedData.success) {
    res.json({
      message: "incorrect inputs"
    })
    return;
  }

  const user = await prismaClient.user.findFirst({
    where: {
      email: parsedData.data.username,
      password: parsedData.data.password
    }
  })

  if (!user) {
    res.status(403).json({
      message: "not authorized"
    })
    return;
  }

  const token = jwt.sign({
    userId: user.id
  }, JWT_SECRET);

  res.json({
    token
  })
})



app.post("/room", middleware, async (req, res) => {

  const data = CreateRoomSchema.safeParse(req.body);
  if (!data.success) {
    res.json({
      message: "incorrect inputs"
    })
    return;
  }
  // @ts-ignore
  const userId = req.userId;

  try {
    const room = await prismaClient.room.create({
      data: {
        slug: data.data.name,
        adminId: userId
      }
    })
    res.json({
      roomId: room.id
    })
  } catch (e) {
    res.status(411).json({
      message: "room already exists with this name"
    })
  }

})
app.listen(3001);

