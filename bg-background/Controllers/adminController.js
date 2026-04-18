import Admin from "../Models/Admin.js";
import jwt from "jsonwebtoken";
import User from "../Models/User.js";
import Category from "../Models/Category.js";
import Product from "../Models/Product.js";
import Order from "../Models/Order.js";

export const registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;
 if (!name || !email  || !password) {
      return res.status(400).json({
        result: "false",
        message: "All field are req ,name,email,password",
      });
    }
    // Check existing admin
    const adminExists = await Admin.findOne({ email });
    if (adminExists) {
      return res.status(400).json({ message: "Admin already exists" });
    }

    // Create admin
    const admin = await Admin.create({ name, email, password });

    // Generate token
    

    res.status(201).json({
      message: "Admin registered successfully",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.ACCESS_TOKEN_SECURITY,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getAllUsers = async (req, res) => {
  try {
    // pagination
    const page = parseInt(req.query.page) || 1;
    const limit = 10;

    const skip = (page - 1) * limit;

    // users fetch (password hide)
    const users = await User.find()
      .select("-password -otp")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const totalUsers = await User.countDocuments();

    res.json({
      success: true,
      totalUsers,
      page,
      totalPages: Math.ceil(totalUsers / limit),
      users,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const blockUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isBlocked = true;
    await user.save();

    res.json({
      success: true,
      message: "User blocked successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const unblockUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isBlocked = false;
    await user.save();

    res.json({
      success: true,
      message: "User unblocked successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const createCategory = async (req, res) => {
  let { name, description } = req.body;

  try {
    const missingFields = [];

    if (!name) missingFields.push("name");
    if (!description) missingFields.push("description");
    if (!req.file) missingFields.push("image");

    if (missingFields.length > 0) {
      return res.status(400).json({
        result: false,
        message: `Missing required fields:${missingFields.join(",")}`,
      });
    }

    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return res.status(400).json({
        result: false,
        message: "Category alredy exists",
      });
    }

    const image = req.file ? req.file.filename : "";

    const newCategory = new Category({
      name,
      description,
      image,
    });

    const savedCategory = await newCategory.save();

    res.status(200).json({
      result: true,
      message: "Category Add Success full",
      data: savedCategory,
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Internal server error",
    });
  }
};

export const getallcategory = async (req, res) => {
  try {
    let category = await Category.find();
    if (category.length < 0) {
      return res.status(400).json({
        result: false,
        message: "Category empty",
      });
    }

    res.status(200).json({
      result: true,
      message: " Get all Category successfull",
      data: category,   
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Enternal error",
    });
  }
};
           
export const deleteCategory = async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({
      result: false,
      message: "Invalid Category ID",
    });
  }

  try {
    const category = await Category.findById(id);
    if (!category) {
      return res.status(400).json({
        return: false,
        message: "Category not found",
      });
    }
    await category.deleteOne();
    res.status(200).json({
      result: true,
      message: "Category delete successfully",
    });
  } catch (error) {
    res.stutus(500).json({
      result: false,
      message: "Internal server error",
    });
  }
};


export const updateCategory = async(req, res) => {
let {
id ,
 name , 
 description,



} = req.body;
const missingFields = [];
  if (!id) missingFields.push("id");
  if (!name) missingFields.push("name");
  if(!description) missingFields.push("description");
  if (missingFields.length > 0) {
    return res.status(400).json({
      result: false,
    message: `Missing required fields:${missingFields.join(",")}`,
    });
  }
  try {
    let category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        result: false,
        message: "Category not found"
      });
    }
    const image = req.file ? req.file.filename : "";

    await category.updateOne({
      
      name,
      description,
      image,
    });

    const updatedCategory = await Category.findById(id);

    return res.status(200).json({
      result: true,
      message: "Category updated successfully",
      data: updatedProduct
    });

  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Internal server error",
      error: error.message
    });
  }
};  


export const getallproduct = async(req ,res)=> {
try {
  let product = await  Product.find()
  console.log("getallproduct" , product)
  if(product.length === 0)   {
    return res.status(400).json({
      result : false,
      message : "Product empty"
    })
    
  }
  
 res.status(200).json({
      result: true,
      message : " Get all Product successfull",
      data:product
     })


} catch (error) {
  return res.status(500).json({
    result : false,
    message : "Enternal error"
  })
}


}

export const createProduct = async (req, res) => {
  let {
    name,
    description,
    price,
    category,
    stock,
    unit,
    rating,
    brand,
    discount,
  } = req.body;

  const missingFields = [];
  if (!name) missingFields.push("name");
  if (!description) missingFields.push("description");
  if (!price) missingFields.push("price");
  if (!category) missingFields.push("category");
  if (!stock) missingFields.push("stock");
  if (!unit) missingFields.push("unit");
  if (!rating) missingFields.push("rating");
  if (!brand) missingFields.push("brand");
  if (!discount) missingFields.push("discount");
  if (missingFields.length > 0) {
    return res.status(400).json({
      result: false,
      message: `Missing required fields:${missingFields.join(",")}`,
    });
  }     
  try {
    const existingProduct = await Product.findOne({ name });
    console.log(existingProduct);
    if (existingProduct) {
      return res.status(400).json({
        result: false,
        message: "Product alredy exists",
      });
    }

    const image = req.file ? req.file.filename : "";

    const newProduct = new Product({
      name,
      description,
      image,
      price,
      category,
      stock,
      unit,
      rating,
      brand,
      discount,
    });

    const savedProduct = await newProduct.save();
    
console.log("savedProduct",savedProduct)
    res.status(200).json({
      result: true,
      message: "Product Add Success full",
      data: savedProduct,
    });
  } catch (error) {
  console.log("ERROR AA RAHA HAI:", error); // 👈 add this
  return res.status(500).json({
    result: false,
    message: "Internal server error",
  });
}
};


//  export const createProduct = async (req, res) => {
//   try {
//     const {
//       name,
//       description,
//       price,
//       category,
//       stock,
//       unit,
//       rating,
//       brand,
//       discount,
//     } = req.body;

//     // ✅ Image (multer)
//     const image = req.file ? req.file.filename : null;

//     // ✅ Required fields check
//     const missingFields = [];

//     if (!name) missingFields.push("name");
//     if (!description) missingFields.push("description");
//     if (!image) missingFields.push("image");
//     if (price === undefined) missingFields.push("price");
//     if (!category) missingFields.push("category");
//     if (stock === undefined) missingFields.push("stock");
//     if (!unit) missingFields.push("unit");
//     if (rating === undefined) missingFields.push("rating");
//     if (!brand) missingFields.push("brand");
//     if (discount === undefined) missingFields.push("discount");

//     if (missingFields.length > 0) {
//       return res.status(400).json({
//         success: false,
//         message: `Missing fields: ${missingFields.join(", ")}`,
//       });
//     }

//     // ✅ Check duplicate product
//     const existingProduct = await Product.findOne({ name });

//     if (existingProduct) {
//       return res.status(400).json({
//         success: false,
//         message: "Product already exists",
//       });
//     }

//     // ✅ Create product
//     const product = new Product({
//       name,
//       description,
//       image,
//       price,
//       category,
//       stock,
//       unit,
//       rating,
//       brand,
//       discount,
//     });

//     const savedProduct = await product.save();

//     res.status(201).json({
//       success: true,
//       message: "Product created successfully",
//       data: savedProduct,
//     });

//   } catch (error) {
//     console.log("Error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };
        
              
export const deleteProduct = async (req, res) => {
  const { id } = req.params;

  // Validate ID
  if (!id) {
    return res.status(400).json({ result: false, message: "Invalid Product ID" });
  }

  try {
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ result: false, message: "Product not found" });
    }

    await product.deleteOne(); // delete product

    res.status(200).json({
      result: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    res.status(500).json({ result: false, message: "Internal server error", error: error.message });
  }
};


export const updateProduct = async (req, res) => {
 let {
  id,
    name,
    description,
    price,
    category,
    stock,
    unit,
    rating,
    brand,
    discount,
  } = req.body;

  const missingFields = [];
  if (!id) missingFields.push("id");
  if (!name) missingFields.push("name");
  if (!price) missingFields.push("price");
  if (!stock) missingFields.push("stock");
  if (missingFields.length > 0) {
    return res.status(400).json({
      result: false,
      message: `Missing required fields:${missingFields.join(",")}`,
    });
  }
  try {
    let product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        result: false,
        message: "Product not found"
      });
    }
    const image = req.file ? req.file.filename : "";

    await product.updateOne({
      name,
      description,
      price,
      category,
      stock,
      unit,
      rating,
      brand,
      discount,
      image
    });

    const updatedProduct = await Product.findById(id);

    return res.status(200).json({
      result: true,
      message: "Product updated successfully",
      data: updatedProduct
    });

  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Internal server error",
      error: error.message
    });
  }
};



export const getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;

    const skip = (page - 1) * limit;

    const products = await Product.find()
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments();

    res.status(200).json({
      success: true,
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//order
//admin dashbord
export const getAdminStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();

    const totalRevenueData = await Order.aggregate([
      { $match: { paymentStatus: "completed" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]);

    const totalRevenue = totalRevenueData[0]?.totalRevenue || 0;

    const pendingOrders = await Order.countDocuments({ status: "pending" });

    res.json({
      success: true,
      totalOrders,
      totalRevenue,
      pendingOrders,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;

    const skip = (page - 1) * limit;

    const orders = await Order.find()
      .populate("userId", "name email")
      .populate("products.productId", "name price")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalOrders = await Order.countDocuments();

    res.json({
      success: true,
      totalOrders,
      page,
      totalPages: Math.ceil(totalOrders / limit),
      orders,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};    
 
export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;

    // auto dates
    if (status === "delivered") {
      order.deliveredDate = new Date();
      order.paymentStatus = "completed";
    }

    if (status === "cancelled") {
      order.cancelledAt = new Date();
    }

    await order.save();

    res.json({
      success: true,
      message: "Order status updated",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("userId", "name email phone")
      .populate("products.productId", "name price description");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// dashbord 

export const getDashboardStats = async (req, res) => {
  try {
    // ===== USERS =====
    const totalUsers = await User.countDocuments();
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    const blockedUsers = await User.countDocuments({ isBlocked: true });

    // ===== ORDERS =====
    const totalOrders = await Order.countDocuments();

    const pendingOrders = await Order.countDocuments({ status: "pending" });
    const deliveredOrders = await Order.countDocuments({ status: "delivered" });
    const cancelledOrders = await Order.countDocuments({ status: "cancelled" });

    // ===== REVENUE =====
    const revenueData = await Order.aggregate([
      { $match: { paymentStatus: "completed" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]);

    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    // ===== RECENT ORDERS =====
    const recentOrders = await Order.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,

      users: {
        total: totalUsers,
        verified: verifiedUsers,
        blocked: blockedUsers,
      },

      orders: {
        total: totalOrders,
        pending: pendingOrders,
        delivered: deliveredOrders,
        cancelled: cancelledOrders,
      },

      revenue: totalRevenue,

      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};