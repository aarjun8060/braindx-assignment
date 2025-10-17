/**
 * auth.js
 * @description :: middleware that checks authentication and authorization of user
 */

import passport from "passport";
import jwt from "jsonwebtoken";
import { LOGIN_ACCESS, PLATFORM, JWT } from "../constants.js";
import { dbServiceFindOne } from "../db/dbServices.js";
import { User } from "../models/user.model.js";
import { UserTokens } from "../models/userToken.model.js";
import { Project } from "../models/project.model.js";

/**
 * @description : returns callback that verifies required rights and access
 * @param {Object} req : request of route.
 * @param {callback} resolve : resolve callback for succeeding method.
 * @param {callback} reject : reject callback for error.
 * @param {int} platform : platform
 */
const verifyCallback =
  (req, resolve, reject, platform) => async (error, user, info) => {
    if (error || info || !user) {
      return reject("Unauthorized User");
    }

    req.user = user;
    if (!user.isActive || user.isDeleted) {
      return reject("User is deactivated");
    }
    let userToken = await dbServiceFindOne(UserTokens, {
      token: req.headers.authorization.replace("Bearer ", ""),
      userId: user.id,
    });
    console.log("userToken", userToken);
    if (!userToken) {
      return reject("Token not found");
    }
    if (userToken.isTokenExpired) {
      return reject("Token is Expired");
    }
    if (user.userType) {
      let allowedPlatforms = LOGIN_ACCESS[user.userType]
        ? LOGIN_ACCESS[user.userType]
        : [];
      console.log(allowedPlatforms);
      if (!allowedPlatforms.includes(platform)) {
        return reject("Unauthorized user");
      }
    }
    resolve();
  };

/**
 * @description : authentication middleware for request.
 * @param {Object} req : request of route.
 * @param {Object} res : response of route.
 * @param {callback} next : executes the next middleware succeeding the current middleware.
 * @param {int} platform : platform
 */
export const auth = (platform) => async (req, res, next) => {
  if (platform == PLATFORM.USERAPP) {
    return new Promise((resolve, reject) => {
      passport.authenticate(
        "userapp-rule",
        { session: false },
        verifyCallback(req, resolve, reject, platform)
      )(req, res, next);
    })
      .then(() => next())
      .catch((error) => {
        return res.unAuthorized({ message: error.message });
      });
  } else if (platform == PLATFORM.ADMIN) {
    console.log("plat", platform, req.headers);
    return new Promise((resolve, reject) => {
      passport.authenticate(
        "admin-rule",
        { session: false },
        verifyCallback(req, resolve, reject, platform)
      )(req, res, next);
    })
      .then(() => next())
      .catch((error) => {
        return res.unAuthorized({ message: error.message });
      });
  }
};

/**
 * @description : JWT authentication middleware for request
 * @param {Object} req : request of route
 * @param {Object} res : response of route
 * @param {callback} next : executes the next middleware
 */
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (!token) {
      return res.unAuthorized({ message: "Access token required" });
    }

    const decoded = jwt.verify(token, JWT.USERAPP_SECRET);
    
    // Check if token exists in database
    const userToken = await dbServiceFindOne(UserTokens, {
      token: token,
      userId: decoded._id,
    });

    if (!userToken) {
      return res.unAuthorized({ message: "Invalid token" });
    }

    if (userToken.isTokenExpired) {
      return res.unAuthorized({ message: "Token expired" });
    }

    // Get user details
    const user = await dbServiceFindOne(User, { _id: decoded._id });
    if (!user || !user.isActive || user.isDeleted) {
      return res.unAuthorized({ message: "User not found or deactivated" });
    }
    console.log("user", user, decoded,token);
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    return res.unAuthorized({ message: "Invalid token" });
  }
};

/**
 * @description : Role-based authorization middleware
 * @param {Array} roles : allowed roles
 */
export const requireRole = (roles) => {
  return (req, res, next) => {
    console.log("roles", roles, req.user);
    if (!req.user) {
      return res.unAuthorized({ message: "Authentication required" });
    }

    if (roles && req.user.role && !roles.includes(req.user.role)) {
      return res.badRequest({ message: "Insufficient permissions" });
    }

    next();
  };
};
