import { User } from "../models/user.model";
import bcrypt from "bcryptjs";
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (password < 6)
      return res
        .status(400)
        .json({ message: "the password cannot be less than 6 characters" });

    const user = await User.findOne(email);
    if (user) return res.status(400).json({ message: "email already exists " });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });
    if (newUser) {
      //generate jwt token
    } else return res.status(400)({ message: "Invalid user data" });
  } catch (error) {}
};

export const login = (req, res) => {
  res.send("this is login");
};
export const logout = (req, res) => {
  res.send("this is login");
};
