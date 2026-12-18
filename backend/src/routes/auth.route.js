import express from "express";
const router = express.Router();
router.get("/signup", (req, res) => {
  res.send("this is signup");
});
router.get("/login", (req, res) => {
  res.send("this is login");
});
router.get("/logout", (req, res) => {
  res.send("this is logout");
});
router.get("/signup", (req, res) => {
  res.send("this is signup");
});
export default router;
