const { toTitleCase, validateEmail } = require("../config/function");
const bcrypt = require("bcryptjs");
const userModel = require("../models/users");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/keys");

class Auth {
  async isAdmin(req, res) {
    let { loggedInUserId } = req.body;
    try {
      let loggedInUserRole = await userModel.findById(loggedInUserId);
      res.json({ role: loggedInUserRole.userRole });
    } catch {
      res.status(404);
    }
  }

  async allUser(req, res) {
    try {
      let allUser = await userModel.find({});
      res.json({ users: allUser });
    } catch {
      res.status(404);
    }
  }

  /* User Registration/Signup controller  */
/* User Registration/Signup controller  */
async postSignup(req, res) {
  let { name, email, password, cPassword, adminCode } = req.body;
  let error = {};

  if (!name || !email || !password || !cPassword) {
    error = {
      ...error,
      name: "Field must not be empty",
      email: "Field must not be empty",
      password: "Field must not be empty",
      cPassword: "Field must not be empty",
    };
    return res.json({ error });
  }

  if (name.length < 3 || name.length > 25) {
    error = { ...error, name: "Name must be 3-25 characters" };
    return res.json({ error });
  } else {
    if (validateEmail(email)) {
      name = toTitleCase(name);

      if (password.length < 8 || password.length > 255) {
        error = {
          ...error,
          password: "Password must be at least 8 characters",
          name: "",
          email: "",
        };
        return res.json({ error });
      } else {
        try {
          password = bcrypt.hashSync(password, 10);
          const existingUser = await userModel.findOne({ email: email });
          if (existingUser) {
            error = {
              ...error,
              password: "",
              name: "",
              email: "Email already exists",
            };
            return res.json({ error });
          } else {
            // ✅ Admin or User logic here
            const isAdmin = adminCode === process.env.ADMIN_SECRET;

            let newUser = new userModel({
              name,
              email,
              password,
              userRole: isAdmin ? 1 : 0, // 1 = Admin, 0 = Customer
            });

            await newUser.save();

            return res.json({
              success: isAdmin
                ? "Admin account created successfully."
                : "Account created successfully. Please login.",
            });
          }
        } catch (err) {
          console.log(err);
          return res.status(500).json({ error: "Something went wrong." });
        }
      }
    } else {
      error = {
        ...error,
        password: "",
        name: "",
        email: "Email is not valid",
      };
      return res.json({ error });
    }
  }
}


  /* User Login/Signin controller  */
  async postSignin(req, res) {
    let { email, password } = req.body;
    if (!email || !password) {
      return res.json({
        error: "Fields must not be empty",
      });
    }
    try {
      const data = await userModel.findOne({ email: email });
      if (!data) {
        return res.json({
          error: "Invalid email or password",
        });
      } else {
        const login = await bcrypt.compare(password, data.password);
        if (login) {
          const token = jwt.sign(
            { _id: data._id, role: data.userRole },
            JWT_SECRET
          );
          const encode = jwt.verify(token, JWT_SECRET);
          return res.json({
            token: token,
            user: encode,
          });
        } else {
          return res.json({
            error: "Invalid email or password",
          });
        }
      }
    } catch (err) {
      console.log(err);
    }
  }
}

const authController = new Auth();
module.exports = authController;
