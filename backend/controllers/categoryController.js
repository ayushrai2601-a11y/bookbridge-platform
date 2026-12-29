const Category = require('../models/Category');
const Book = require('../models/Book');

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

exports.getCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    const allBooks = await Book.find();
    const countMap = {};
    for (const b of allBooks) {
      const cid = String(b.category?._id || b.category || '');
      countMap[cid] = (countMap[cid] || 0) + 1;
    }
    const enriched = categories.map((cat) => {
      const obj = typeof cat.toObject === 'function' ? cat.toObject() : { ...cat };
      obj.bookCount = countMap[String(obj._id)] || 0;
      return obj;
    });
    res.json({ categories: enriched });
  } catch (err) {
    next(err);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name, description, color } = req.body;
    const slug = slugify(name);
    const existing = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (existing) {
      return res.status(409).json({ message: 'Category already exists.' });
    }
    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description || '',
      color: color || '#0F2547',
    });
    res.status(201).json({ message: 'Category created.', category });
  } catch (err) {
    next(err);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name) {
      updates.name = req.body.name.trim();
      updates.slug = slugify(req.body.name);
    }
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.color !== undefined) updates.color = req.body.color;

    const category = await Category.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    res.json({ message: 'Category updated.', category });
  } catch (err) {
    next(err);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const linkedBooks = await Book.countDocuments({ category: req.params.id });
    if (linkedBooks > 0) {
      return res.status(400).json({
        message: `Cannot delete category with ${linkedBooks} linked book(s). Reassign them first.`,
      });
    }
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
};
