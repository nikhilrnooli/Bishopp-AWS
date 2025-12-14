/* 
 Issue 1 :
In uploads folder you need create 3 folder like below.
Folder structure will be like: 
public -> uploads -> 1. products 2. customize 3. categories
*** Now this folder will automatically create when we run the server file

 Issue 2:
For admin signup just go to the auth 
controller then newUser obj, you will 
find a role field. role:1 for admin signup &
role: 0 or by default it for customer signup.
go user model and see the role field.
*/

const express = require("express");
const app = express();
require("dotenv").config();
const mongoose = require("mongoose");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const cors = require("cors");

// Import Routers
const authRouter = require("./routes/auth");
const categoryRouter = require("./routes/categories");
const productRouter = require("./routes/products");
const brainTreeRouter = require("./routes/braintree");
const orderRouter = require("./routes/orders");
const usersRouter = require("./routes/users");
const customizeRouter = require("./routes/customize");
const paymentRouter = require("./routes/payment");



// Import Auth middleware for check user login or not
const { loginCheck } = require("./middleware/auth");
const CreateAllFolder = require("./config/uploadFolderCreateScript");

/* Create All Uploads Folder if not exists | For Uploading Images */
CreateAllFolder();

// ------------------------------------------
// ✅ 1️⃣ MongoDB Connection
// ------------------------------------------
mongoose
  .connect(process.env.DATABASE, {
    tls: true,
    tlsAllowInvalidCertificates: true,
    authMechanism: "SCRAM-SHA-1",
    serverSelectionTimeoutMS: 5000,
  })
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((err) => console.log("❌ Database Not Connected!!!", err));

// mongoose
//   .connect(process.env.DATABASE, {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
//   })

// ------------------------------------------
// ✅ 2️⃣ Middleware
// ------------------------------------------
app.use(morgan("dev"));
app.use(cookieParser());

// ✅ Increase body and file upload size limit
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));



const corsOptions = {
  origin: [
    "https://bishopp.shop",
    "https://www.bishopp.shop",
    "http://localhost:3000",
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "token"],
  credentials: true,
  optionsSuccessStatus: 200,
};

// Enable CORS globally
app.use(cors(corsOptions));

// ✅ Handle preflight requests explicitly
app.options("*", cors(corsOptions));

// ✅ Serve static files
app.use(express.static("public"));

// ------------------------------------------
// ✅ 3️⃣ Health Check Route (used by Elastic Beanstalk)
// ------------------------------------------
app.get("/", (req, res) => {
  res.status(200).send("Server is healthy ✅");
});

// ------------------------------------------
// ✅ 4️⃣ API Routes
// ------------------------------------------
app.use("/api", authRouter);
app.use("/api/user", usersRouter);
app.use("/api/category", categoryRouter);
app.use("/api/product", productRouter);
app.use("/api", brainTreeRouter);
app.use("/api/order", orderRouter);
app.use("/api/customize", customizeRouter);
app.use("/api/payment", paymentRouter);


// ------------------------------------------
// ✅ 5️⃣ Run Server
// ------------------------------------------
// ✅ Always listen on 8080 for AWS
const PORT = process.env.PORT || 8080;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server is up and running on port ${PORT}`);
});

