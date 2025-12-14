const { toTitleCase } = require("../config/function");
const categoryModel = require("../models/categories");
const fs = require("fs");
const path = require("path");

class Category {
  // Get all categories
  async getAllCategory(req, res) {
    try {
      const categories = await categoryModel.find({}).sort({ _id: -1 });
      return res.json({ Categories: categories });
    } catch (err) {
      console.error("Error fetching categories:", err);
      return res.status(500).json({ error: "Server error fetching categories" });
    }
  }

  // Add a new category
  async postAddCategory(req, res) {
    try {
      const { cName, cDescription, cStatus } = req.body;
      const cImage = req.file ? req.file.filename : null;

      if (!cName || !cDescription || !cStatus || !cImage) {
        return res.status(400).json({ error: "All fields are required" });
      }

      const filePath = path.join(__dirname, `../public/uploads/categories/${cImage}`);

      const existing = await categoryModel.findOne({ cName: toTitleCase(cName) });
      if (existing) {
        // Delete uploaded image if duplicate
        fs.unlink(filePath, (err) => {
          if (err) console.error("File delete error:", err);
        });
        return res.status(400).json({ error: "Category already exists" });
      }

      const newCategory = new categoryModel({
        cName: toTitleCase(cName),
        cDescription,
        cStatus,
        cImage,
      });

      await newCategory.save();

      return res.json({ success: "Category created successfully" });
    } catch (err) {
      console.error("Error adding category:", err);
      return res.status(500).json({ error: "Server error adding category" });
    }
  }

  // Edit category
  async postEditCategory(req, res) {
    try {
      const { cId, cDescription, cStatus } = req.body;

      if (!cId || !cDescription || !cStatus) {
        return res.status(400).json({ error: "All fields are required" });
      }

      const updated = await categoryModel.findByIdAndUpdate(
        cId,
        {
          cDescription,
          cStatus,
          updatedAt: Date.now(),
        },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({ error: "Category not found" });
      }

      return res.json({ success: "Category updated successfully" });
    } catch (err) {
      console.error("Error editing category:", err);
      return res.status(500).json({ error: "Server error editing category" });
    }
  }

  // Delete category
  async getDeleteCategory(req, res) {
    try {
      const { cId } = req.body;
      if (!cId) {
        return res.status(400).json({ error: "Category ID is required" });
      }

      const category = await categoryModel.findById(cId);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }

      const filePath = path.join(__dirname, `../public/uploads/categories/${category.cImage}`);

      await categoryModel.findByIdAndDelete(cId);

      // Delete associated image
      fs.unlink(filePath, (err) => {
        if (err) console.error("File delete error:", err);
      });

      return res.json({ success: "Category deleted successfully" });
    } catch (err) {
      console.error("Error deleting category:", err);
      return res.status(500).json({ error: "Server error deleting category" });
    }
  }
}

module.exports = new Category();
