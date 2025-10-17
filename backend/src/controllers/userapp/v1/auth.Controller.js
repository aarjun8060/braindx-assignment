/**
 * auth.Controller.js
 * @description :: exports All authentication methods and controller for User
 */

import { USER_TYPES, PLATFORM, LS_KEY } from "../../../constants.js";
import { User } from "../../../models/user.model.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { validateParamsWithJoi } from "../../../utils/validateRequest.js";
import { schemaKeys } from "../../../utils/validation/userValidation.js";
import {
  dbServiceCreate,
  dbServiceFind,
  dbServiceFindOne,
  dbServiceUpdateOne,
} from "../../../db/dbServices.js";
import * as common from "../../../utils/common.js";
import { loginUser } from "../../../services/auth.services.js";
import { isValidObjectId } from "mongoose";
import dayjs from "dayjs";

/**
 *
 * @param {Object} req: request  for register and It have { phone,email,password}
 * @param {*} res : response for register and stored user's data in data with validation
 */
const register = asyncHandler(async (req, res) => {
  // Required Validation
  let { phone, email, password } = req.body;

  if (!(phone || email)) {
    return res.badRequest({
      message: "Insufficient request parameters! email or phone  is required.",
    });
  }
  if (!password) {
    return res.badRequest({
      message: "Insufficient request parameters! password is required.",
    });
  }

  // validation
  let validateRequest = validateParamsWithJoi(req.body, schemaKeys);

  if (!validateRequest.isValid) {
    return res.validationError({
      message: `Invalid values in parameters, ${validateRequest.message}`,
    });
  }

  const data = new User({
    ...req.body,
    userType: USER_TYPES.User,
  });
  // check data avaible in database or not
  if (req.body.email) {
    let checkUniqueFields = await common.checkUniqueFieldsInDatabase(
      User,
      ["email"],
      data,
      "REGISTER"
    );
    if (checkUniqueFields.isDuplicate) {
      return res.validationError({
        message: `${checkUniqueFields.value} already exists.Unique ${checkUniqueFields.field} are allowed.`,
      });
    }
  } else if (req.body.phone) {
    let checkUniqueFields = await common.checkUniqueFieldsInDatabase(
      User,
      ["phone"],
      data,
      "REGISTER"
    );
    if (checkUniqueFields.isDuplicate) {
      return res.validationError({
        message: `${checkUniqueFields.value} already exists.Unique ${checkUniqueFields.field} are allowed.`,
      });
    }
  }

  // create  User
  const result = await dbServiceCreate(User, data);
  return res.success({
    data: result,
    message: "register successfully",
  });
});

/**
 * @description : login with username and password
 * @param {Object} req : request for login
 * @param {Object} res : response for login
 * @return {Object} : response for login {status, message, data}
 */

const login = asyncHandler(async (req, res) => {
  let { email, password } = req.body;

  if (!email || !password) {
    return res.badRequest({
      message:
        "Insufficient request parameters! email or password  is required.",
    });
  }

  let roleAccess = false;
  let result = await loginUser(email, password, PLATFORM.USERAPP, roleAccess);
  console.log("result", result);
  if (result.flag) {
    return res.badRequest({ message: result.data });
  }

  // Set HTTP-only cookie
  res.cookie(LS_KEY.auth_token, result.data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });

  return res.success({
    data: result.data,
    message: "Login Successful",
  });
});

/**
 * @description : find document of User from table by id;
 * @param {Object} req : request including id in request params.
 * @param {Object} res : response contains document retrieved from table.
 * @return {Object} : found User. {status, message, data}
 */
const getUser = asyncHandler(async (req, res) => {
  try {
    if (!req.user.id) {
      return res.badRequest({
        message: "Insufficient request parameters! id is required.",
      });
    }
    if (!isValidObjectId(req.user.id)) {
      return res.validationError({ message: "invalid object" });
    }

    let query = {
      _id: req.user.id,
    };
    let options = {};

    let foundUser = await dbServiceFindOne(User, query, options);

    if (!foundUser) {
      return res.internalServerError();
    }

    return res.success({ data: foundUser });
  } catch (error) {
    return res.internalServerError({ message: error.message });
  }
});

/**
 * @description : logout user and clear token
 * @param {Object} req : request for logout
 * @param {Object} res : response for logout
 * @return {Object} : response for logout {status, message}
 */
const logout = asyncHandler(async (req, res) => {
  try {
    const token = req.cookies.auth_token || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.badRequest({
        message: "No token found for logout",
      });
    }

    // Clear the HTTP-only cookie
    res.clearCookie('auth_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return res.success({
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.internalServerError({
      message: "Logout failed",
    });
  }
});


const getEmployeesList = asyncHandler(async (req, res) => {
  try {
    const query = {
      userType: USER_TYPES.User,
      isActive: true,
      isDeleted: false,
    };
    const employees = await dbServiceFind(User, query);
    return res.success({ data: employees });
  } catch (error) {
    return res.internalServerError({ message: error.message });
  }
});
export { register, login, logout, getUser, getEmployeesList };
