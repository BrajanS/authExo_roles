import "dotenv/config";
import UserModel from "../models/users.model.js";
import argon2 from "argon2";
import jwt from "jsonwebtoken";

const getUsersController = async (_, res) => {
  try {
    const users = await UserModel.find({}, { password: 0 });
    if (users) {
      res.status(200).json(users);
    } else {
      res.status(400).send("Couldn't manage to find users");
    }
  } catch (err) {
    console.error(err);
    res.status(500).send("Something went wrong during finding user");
  }
};

const makeUserController = async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const findIfExists = await UserModel.exists({ username: username });
    if (!findIfExists) {
      const hashedPassword = await argon2.hash(password, {
        type: argon2.argon2id,
      });
      if (hashedPassword) {
        const makeUser = await UserModel.create({
          username: username,
          password: hashedPassword,
          role: role,
        });
        if (makeUser) {
          res.status(201).json(makeUser);
        } else {
          res.status(400).send("Failed creating the User");
        }
      } else {
        res.status(500).send("Hashing failed");
      }
    } else {
      res
        .status(409)
        .send("The username already exists. Please use a different Username");
    }
  } catch (err) {
    console.error(err);
    res.status(500).send("Something went wrong while making user");
  }
};

const loginController = async (req, res) => {
  try {
    const loginData = req.body;
    const findIfExists = await UserModel.findOne(
      {
        username: loginData.username,
      },
      { _id: 1, username: 1, password: 1 }
    );
    if (findIfExists) {
      const verifPassword = await argon2.verify(
        findIfExists.password,
        loginData.password
      );
      if (verifPassword) {
        const intervalTypes = ["m", "h"];
        const expireTime = { value: 1, duration: intervalTypes[1] };
        const cookieTimeMultiplier =
          expireTime.duration === intervalTypes[1]
            ? 60 * 60 * 1000 // 1 hour
            : 60 * 1000; // 1 minute
        // prettier-ignore
        const token = jwt.sign({ id: findIfExists._id }, process.env.JWT_SECRET, { expiresIn: `${expireTime.value}${expireTime.duration}` }); // Signs a Token
        // Makes a secure cookie 'jwt' containing the Token
        res.cookie("jwt", token, {
          httpOnly: true,
          secure: false,
          sameSite: "strict",
          maxAge: expireTime.value * cookieTimeMultiplier,
        });
        res.status(200).send(`Logged-in as ${findIfExists.username}`);
      } else {
        res.status(401).send("Wrong password, Not Authorized !");
      }
    } else {
      res
        .status(404)
        .send("This user doesn't even exist, therefore can't login");
    }
  } catch (err) {
    console.error(err);
    res.status(500).send("Something went wrong while Logging in...");
  }
};

const logoutController = async (_, res) => {
  try {
    res.clearCookie("jwt", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
    });
    res.status(200).send("Sucessfully logged out");
  } catch (err) {
    console.error(err);
    res.status(500).send("Something went wrong while trying to logout");
  }
};

export {
  getUsersController,
  makeUserController,
  loginController,
  logoutController,
};
