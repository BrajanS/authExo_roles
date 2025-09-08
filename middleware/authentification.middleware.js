import jwt from "jsonwebtoken";
import UserModel from "../models/users.model.js";

const authentificate = async (req, res, next) => {
  try {
    const jwtCookie = req.cookies.jwt;
    if (jwtCookie) {
      const verifyToken = jwt.verify(jwtCookie, process.env.JWT_SECRET);
      if (verifyToken) {
        req.user = verifyToken;
        next();
      } else {
        res.status(401).send("Invalid token");
      }
    } else {
      res
        .status(401)
        .send("Not Authorized to access this route, please login first.");
    }
  } catch (err) {
    console.error(err);
    res.status(500).send(`Something went wrong while Authenticating`);
  }
};

const roleVerif = async (req, res, next) => {
  try {
    const user = req.user.id;
    if (user) {
      const findUser = await UserModel.findById(user, {
        _id: 0,
        password: 0,
      });
      if (findUser) {
        if (findUser.role === "admin") {
          req.role = { username: findUser.username, role: findUser.role };
          next();
        } else {
          res.status(403).send("You are not in 'admin' role");
        }
      } else {
        res.status(404).send("In roles verif couldn't find User by id");
      }
    } else {
      res.status(403).send("Add authentification first");
    }
  } catch (err) {
    console.error(err);
    res.status(500).send(`Something went wrong while Authenticating`);
  }
};

export { authentificate, roleVerif };
