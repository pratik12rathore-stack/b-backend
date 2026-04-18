import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  description: String,
  image: String,
  
  //  product: {
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref:"Product",
  //     required: true,
  //   },
  
  isActive: {
    type: Boolean,
    default: true
  }
});

const Category = mongoose.model('Category', categorySchema);
export default Category;