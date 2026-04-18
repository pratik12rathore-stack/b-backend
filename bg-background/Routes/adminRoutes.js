import express from "express";
import {
  registerAdmin,
  loginAdmin,
  blockUser,
  unblockUser,
  getAllUsers,

  // category
  createCategory,
  getallcategory,
  deleteCategory,
  updateCategory,

  // product
  createProduct,
  getallproduct,
  updateProduct,
  deleteProduct,
  getProducts,

  // orders
  getAllOrders,
  getAdminStats,
  getOrderById,
  updateOrderStatus,
  deleteOrder,

  // dashboard
  getDashboardStats
} from "../Controllers/adminController.js";

import { protectAdmin } from "../Middleware/AdminAuth.js";
import upload from "../Middleware/upload.js";

const router = express.Router();


// ================= AUTH =================
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);


// ================= USERS =================
router.get("/all-users", protectAdmin, getAllUsers);
router.put("/block/:id", protectAdmin, blockUser);
router.put("/unblock/:id", protectAdmin, unblockUser);


// ================= CATEGORY =================
router.post(
  "/createCategory",
  protectAdmin,
  upload.single("image"),
  createCategory
);
// 69be452e5ad482335cb88650

router.get("/getallcategory", getallcategory);

router.delete("/deleteCategory/:id", protectAdmin, deleteCategory);

router.put("/updateCategory/:id", protectAdmin, updateCategory);


// ================= PRODUCT =================
router.post(
  "/createProduct",
  protectAdmin,
  upload.single("image"),
  createProduct
);   

router.get("/getallproduct", getallproduct);

router.put(
  "/updateProduct/:id",
  protectAdmin,
  upload.single("image"),
  updateProduct
);   

router.delete("/deleteProduct/:id", protectAdmin, deleteProduct);

router.get("/products", getProducts); // public (pagination/search)


// ================= DASHBOARD =================
router.get("/dashboard", protectAdmin, getDashboardStats);

router.get("/stats", protectAdmin, getAdminStats);


// ================= ORDERS =================
router.get("/", protectAdmin, getAllOrders);

router.get("/:id", protectAdmin, getOrderById);

router.put("/:id/status", protectAdmin, updateOrderStatus);

router.delete("/:id", protectAdmin, deleteOrder);


export default router;
// import express from "express";
// import { registerAdmin, loginAdmin, blockUser, unblockUser,
//      getAllUsers, createCategory, getallcategory, deleteCategory, 
//      updateCategory,
//      createProduct,
//      getallproduct,
//      updateProduct,
//      deleteProduct,
//      getProducts,
//      getAllOrders,
//      getAdminStats,
//      getOrderById,
//     updateOrderStatus,
//     deleteOrder,
//     getDashboardStats} from "../Controllers/adminController.js";
// import { protectAdmin } from "../Middleware/AdminAuth.js";
// import upload from "../Middleware/upload.js"

// const router = express.Router();

// router.post("/register", registerAdmin);
// router.post("/login", loginAdmin);
// router.get("/all-users", protectAdmin, getAllUsers);
// router.put("/block/:id", protectAdmin, blockUser);
// router.put("/unblock/:id", protectAdmin, unblockUser);
// //category
// router.post("/createCategory",protectAdmin,upload.single("image"),createCategory)
// router.get("/getallcategory",getallcategory)
// router.delete("/deleteCategory:id",deleteCategory)
// router.put("/updateCategory", updateCategory)
// // Protected route
// //product
// router.post("/createProduct",upload.single("image"), createProduct)
// router.get("/getallproduct",getallproduct)
// router.put("/updateProduct",upload.single("image"),updateProduct)

// router.delete("/deleteProduct/:id", deleteProduct)
// router.get("/products", getProducts);
// // order

// router.get("/", protectAdmin,  getAllOrders);
// router.get("/stats", protectAdmin,  getAdminStats);
// // router.get("/filter", protectAdmin, isAdmin, filterOrders);
// router.get("/:id", protectAdmin,  getOrderById);

// router.put("/:id/status", protectAdmin,  updateOrderStatus);

// router.delete("/:id", protectAdmin,  deleteOrder);
// // dashboard
// router.get("/dashboard", protectAdmin,  getDashboardStats);

// export default router;