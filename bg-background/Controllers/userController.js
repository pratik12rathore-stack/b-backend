import Product from "../Models/Product.js";
import User from "../Models/User.js";
import bycrpt from "bcryptjs";
import jwt from "jsonwebtoken";
import Order from "../Models/Order.js";
import Wishlist from "../Models/Wishlist.js";
import Cart from "../Models/Cart.js";

//
export const register = async (req, res) => {
  let { name, email, password, phone } = req.body;

  if (!name || !email || !password || !phone) {
    return res.status(400).json({
      result: false,
      message: "all field are required ,name,email,password,phone",
    });
  }
           
  try {
    let existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        result: false,
        message: "user email alredy exist ..",
      });
    }

    let hashpassword = await bycrpt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashpassword,
      phone,
    });
    await newUser.save();
          
    res.status(200).json({
      result: true,
      message: "user register successfull ",
      data: newUser,
    });
  } catch (error) {
    res.status(500).json({
      result: false,
      messsage: "Internal Server error",
      error,
    });
  }
};     

export const login = async (req, res) => {
  let { email, password } = req.body;
  if (!email || !password) {
    return res.status(404).json({
      result: false,
      message: "email ,password required..",
    });
  }
  try {
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        result: false,
        message: "user not found ",
      });
    }

    let isMatch = await bycrpt.compare(password, user.password);
    if (!isMatch) {
      return res.status(404).json({
        result: false,
        message: "Incorrect password",
      });
    }

const token = jwt.sign({
  userId:user._id

},
  process.env.ACCESS_TOKEN_SECURITY,
  {expiresIn:"7d"}
)

    res.status(200).json({
      result: true,
      message: "User Login Successfull..",
      data: {
        _id: user._id,
        name: user.name,
        password: user.password,
        phone: user.phone,
        email: user.email,
      },
      token
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Internal server error ",
      error,
    });
  }
};

export const userDetails = async (req, res) => {
  let { id } = req.body;
  if (!id) {
    return res.status(404).json({
      result: false,
      message: "id required....",
    });
  }
  try {
    let user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        result: false,
        message: "user not found by id ...",
      });
    }

    res.status(200).json({
      result: true,
      message: "user details get successfull ...",
      data: {
        _id: user._id,
        email: user.email,
        password: user.password,
        phone: user.phone,
        name: user.name,
      },
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "internal server error ",
      error,
    });
  }
};

export const userUpdate = async (req, res) => {
  let { id, name, phone } = req.body;
  if (!id || !name || !phone) {
    return res.status(404).json({
      result: false,
      message: "This filed are required ,id ,name,phone",
    });
  }
  try {
    let user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        result: false,
        message: "user not found ..",
      });
    }

    await user.updateOne({
      name: name,
      phone: phone,
    });

    return res.status(200).json({
      result: true,
      message: "user updated success full",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Internal server error",
      error,
    });
  }
};

export const userDelete = async (req, res) => {
  let { id } = req.params;
  if (!id) {
    return res.status(404).json({
      result: false,
      message: "User id required in params ",
    });
  }
  try {
    let user = await User.findByIdAndDelete(id);

    res.status(200).json({
      result: true,
      message: "user delete success full",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Internal server error ",
    });
  }
};

export const getallproduct = async (req, res) => {
  try {
    let product = await Product.find();
    console.log("getallproduct", product);
    if (product.length < 0) {
      return res.status(400).json({
        result: false,
        message: "Product empty",
      });
    }

    res.status(200).json({
      result: true,
      message: " Get all Product successfull",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Enternal error",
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
 


//1)plce ordr  , cancel order , req return , getorderlist , getuserrturn order ,


export const placeOrder = async (req, res) => {
  try {
    const { userId, products, shippingAddress, paymentMethod } = req.body;

    if (!userId || !products || products.length === 0 || !shippingAddress ||!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "userId, products and shippingAddress,paymentMethod are required",
      });
    }

    // Calculate total amount

    if (!["cash", "card", "online"].includes(paymentMethod)) {
      return res.status(400).json({
        result: "false",
        message: "Invalid pyment mode",
      });
    }

    let totalAmount = 0;

    for (const items of products) {
      const { productId, quantity } = items;
      let product = await Product.findById(productId);
      if (!product) {
        return res.status(400).json({
          result: "false",
          message: `Product not found ${productId}`,
        });
      }
      totalAmount += items.quantity * items.productPrice;
    }

    const newOrder = new Order({
      userId,
      products,
      totalAmount,
      shippingAddress,
      paymentMethod,
      status: "pending",
      paymentStatus: paymentMethod === "cash" ? "pending" : "pending",
    });

    const savedOrder = await newOrder.save();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: savedOrder,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Cancel Order
export const cancelOrder = async (req, res) => {
  try {
    const { orderId, reason } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: "orderId is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ success: false, message: "Invalid orderId format" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    order.status = "cancelled";
    order.cancelReason = reason || "User cancelled";
    await order.save();

    return res.json({
      success: true,
      message: "Order cancelled successfully",
      data: order
    });
  } catch (error) {
    console.error("CancelOrder Error:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error"
    });
  }
};

// Return Order
export const returnOrder = async (req, res) => {
  try {
    const { orderId, reason } = req.body;
    if (!orderId ||!reason) {
      return res.status(400).json({ success: false, message: "orderId ,reason is required" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    order.status = "returned";
    order.returnReason = reason || "User returned";
    await order.save();

    return res.json({ success: true, message: "Order marked as returned", data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get All Orders (Admin)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.json({ success: true, data: orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get Single Order by ID
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.json({ success: true, data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get Orders of a User
export const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    return res.json({ success: true, data: orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const confirmOrder = async (req, res) => {
  try {
    const { orderId } = req.body;

    // 1️⃣ Required field check
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "orderId is required",
      });
    }

    // 2️⃣ Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid orderId format",
      });
    }

    // 3️⃣ Find the order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // 4️⃣ Check if order can be confirmed
    if (order.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled order cannot be confirmed",
      });
    }

    if (order.status === "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Order is already confirmed",
      });
    }

    // 5️⃣ Update status to confirmed
    order.status = "confirmed";
    order.confirmedAt = new Date(); // optional field, can add in schema
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order confirmed successfully",
      data: order,
    });

  } catch (error) {
    console.error("Confirm Order Error:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};




export const addToWishlist = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(userId) ||
      !mongoose.Types.ObjectId.isValid(productId)
    ) {
      return res.status(400).json({ message: "Invalid userId or productId" });
    }

    const existingItem = await Wishlist.findOne({ userId, productId });
    if (existingItem) {
      return res.status(400).json({ message: "Product already in wishlist" });
    }

    const wishlistItem = await Wishlist.create({ userId, productId });

    return res.status(201).json({
      message: "Product added to wishlist",
      data: wishlistItem,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getWishlist = async (req, res) => {
  try {
    const { userId } = req.body;
    console.log(req.body)

    if (!userId) {
      return res.status(400).json({ message: "UserId is required" });
    }

    const wishlist = await Wishlist.find()
      .populate("productId");

    return res.status(200).json({
      message: "Wishlist fetched successfully",
      data: wishlist,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// export const removeFromWishlist = async (req, res) => {
//   try {
//     const { userId, productId } = req.body;
// if(!userId|| !productId){
//   return res.status(400).json({
//     result:"false",
//     message:"field are req, userId,productId"
//   })
// }
//     const deletedItem = await Wishlist.findOneAndDelete(
//       userId,
//       productId,
//     });

//     if (!deletedItem) {
//       return res.status(404).json({ message: "Item alredy removed from wishlist" });
//     }

//     return res.status(200).json({
//       message: "Product removed from wishlist",
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({ message: "Internal server error" });
//   }
// };



export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
    );

    if (!cart) {
      return res.status(400).json({
        result: false,
        message: "Cart is empty",
      });
    }

    return res.status(200).json({
      result: true,
      message: "Cart fetched successfully",
      data: cart,
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Internal server error",
    });
  }
};
     


export const addCartItem = async (req, res) => {
  try {
    const { productId, userId } = req.body;

    if (!productId || !userId) {
      return res.status(400).json({
        result: false,
        message: "Invalid userId or productId",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        result: false,
        message: "Invalid productId",
      });
    }

    // ✅ Product Check
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        result: false,
        message: "Product not found",
      });
    }

    // ✅ Find Cart
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      // 🔥 Create new cart
      cart = new Cart({
        userId,
        items: [
          {
            productId: product._id,
            productName: product.name,
            productPrice: product.price,
            quantity: 1,
            subTotal: product.price * 1,
          },
        ],
        totalPrice: product.price,
      });
    } else {
      // 🔥 Check if product already exists
      const existingItem = cart.items.find(
        (item) => item.productId.toString() === productId
      );

      if (existingItem) {
        return res.status(200).json({
          result: true,
          message: "Product already exists in cart",
          totalProductsInCart: cart.items.length,
          addedProductName: product.name,
          totalPrice: cart.totalPrice,
        });
      }

      // 🔥 Add new product
      const newItem = {
        productId: product._id,
        productName: product.name,
        productPrice: product.price,
        quantity: 1,
        subTotal: product.price * 1,
      };

      cart.items.push(newItem);

      // 🔥 Recalculate total price
      cart.totalPrice = cart.items.reduce(
        (acc, item) => acc + item.subTotal,
        0
      );
    }

    cart.updatedAt = Date.now();
    await cart.save();

    return res.status(200).json({
      result: true,
      message: "Item added to cart successfully",
      totalItems: cart.items.length,
      totalPrice: cart.totalPrice,
      data: cart,
    });
  } catch (error) {
    console.error("Add Cart Error:", error);
    return res.status(500).json({
      result: false,
      message: "Internal server error",
    });
  }
};


export const updateCartItem = async (req, res) => {
  try {

    const { quantity,productId,userId } = req.body;
   

    if (!quantity || !productId ||!userId) {
      return res.status(400).json({
        result: false,
        message: "Invalid quantity ,productId,userId",
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        result: false,
        message: "Quantity must be at least 1",
      });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({
        result: false,
        message: "Cart not found",
      });
    }

    const item = cart.items.find(
      (item) => item.productId.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        result: false,
        message: "Item not found in cart",
      });
    }

    // ✅ Update quantity & subtotal
    item.quantity = quantity;
    item.subTotal = item.productPrice * quantity;

    // ✅ Recalculate total price
    cart.totalPrice = cart.items.reduce(
      (acc, item) => acc + item.subTotal,
      0
    );

    cart.updatedAt = Date.now();
    await cart.save();

    return res.status(200).json({
      result: true,
      message: "Cart updated successfully",
      totalPrice: cart.totalPrice,
      data: cart,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      result: false,
      message: "Internal server error",
    });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(400).json({
        result: false,
        message: "Cart not found",
      });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId,
    );

    cart.updatedAt = Date.now();
    await cart.save();

    return res.status(200).json({
      result: true,
      message: "Item removed successfully",
      data: cart,
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Internal server error",
    });
  }
};

export const clearCart = async (req, res) => {
  
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(400).json({
        result: false,
        message: "Cart not found",
      });
    }

    cart.items = [];
    cart.updatedAt = Date.now();

    await cart.save();

    return res.status(200).json({
      result: true,
      message: "Cart cleared successfully",
    });
  } catch (error) {
    return res.status(500).json({
      result: false,
      message: "Internal server error",
    });
  }
};
