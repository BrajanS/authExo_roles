import express from "express";
import {
  authentificate,
  roleVerif,
} from "../middleware/authentification.middleware.js";
import {
  getUsersController,
  loginController,
  logoutController,
  makeUserController,
} from "../controllers/users.controller.js";

const route = express.Router();

route.get("/", (_, res) => {
  res.send(`<h1 style="font-family:Calibri; font-size:48px;">Root page</h1>`);
});

route.get("/profile", authentificate, roleVerif, (req, res) => {
  const user = req.role.username;
  const role = req.role.role;
  if (user) {
    res.status(200).send(`
  <h2 style="font-family:Calibri; margin:0;">Profile</h2>
  <div style="display:flex; flex-direction:column; box-sizing:border-box; padding:15px; width:fit-content; aspect-ratio:1; border:1px solid black; border-radius:10px; background-color:orange; justify-content:space-evenly; align-items:center; font-family:Calibri;">
    <span><strong>Username:</strong> ${user}</span>
    <span><strong>Role:</strong> ${role}</span>
  </div>  
  `);
  }
});

route.get("/users", authentificate, getUsersController);

route.post("/makeUser", makeUserController);
route.post("/login", loginController);
route.post("/logout", logoutController);

export default route;
