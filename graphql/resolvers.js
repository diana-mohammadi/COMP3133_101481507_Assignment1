
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const Employee = require("../models/employeeModel");
const cloudinary = require("../cloud/cloudinaryConfig");

module.exports = {
  Query: {
    login: async (_, { identifier, password }) => {
      const user = await User.findOne({
        $or: [{ email: identifier }, { username: identifier }]
      });

      if (!user) throw new Error("User not found");

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) throw new Error("Invalid credentials");

      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

      return { token, user };
    },

    getAllEmployees: async () => Employee.find(),

    getEmployeeById: async (_, { id }) => Employee.findById(id),

    searchEmployee: async (_, args) => Employee.find(args)
  },

  Mutation: {
    signup: async (_, { username, email, password }) => {
      const hashedPassword = await bcrypt.hash(password, 10);
      await User.create({ username, email, password: hashedPassword });
      return "User registered successfully";
    },

    addEmployee: async (_, args) => {
      let photoURL = null;

      if (args.employee_photo) {
        const upload = await cloudinary.uploader.upload(args.employee_photo);
        photoURL = upload.secure_url;
      }

      return Employee.create({
        ...args,
        employee_photo: photoURL
      });
    },

    updateEmployee: async (_, { id, ...updates }) =>
      Employee.findByIdAndUpdate(id, updates, { new: true }),

    deleteEmployee: async (_, { id }) => {
      await Employee.findByIdAndDelete(id);
      return "Employee deleted successfully";
    }
  }
};
