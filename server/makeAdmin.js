const mongoose = require("mongoose");
require("dotenv").config();
const User = require("./models/user");

const email = process.argv[2];

if (!email) {
    console.error("Please provide an email address as an argument.");
    console.error("Usage: node makeAdmin.js <user_email>");
    process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("Connected to MongoDB...");
    const user = await User.findOneAndUpdate({ email: email }, { role: "admin" }, { new: true });
    
    if (user) {
        console.log(`Successfully made ${user.email} an admin!`);
    } else {
        console.log(`User with email ${email} not found.`);
    }
  })
  .catch((err) => {
    console.error("Error:", err);
  })
  .finally(() => {
    mongoose.disconnect();
    process.exit(0);
  });
