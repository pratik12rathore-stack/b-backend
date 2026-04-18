import jwt from "jsonwebtoken";
import User from "../Models/User.js";

const Authentication = async(req, res, next) => {
  const authHeader = req.headers.authorization;
                                        
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(403).json({
      result: false,
      message: "Authorization token missing",
    });   
  }   
                                                                              
  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECURITY
    );
    let user = await User.findById(decoded.id)

    req.user = user;

    next();
  } catch (err) {
    return res.status(401).json({
      result: false,
      message: "Invalid Token...",
    });
  }
};
  