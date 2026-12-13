const { z } = require('zod');
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const asyncHandler = require('../middleware/asyncHandler');

const expenseSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(100),
  amount: z.coerce.number({ invalid_type_error: 'Amount must be a number' }).positive('Amount must be greater than 0'),
  category: z.enum(Expense.CATEGORIES, { errorMap: () => ({ message: 'Choose a valid category' }) }).default('Other'),
  date: z.coerce.date({ invalid_type_error: 'Enter a valid date' }).optional(),
  note: z.string().trim().max(300).optional(),
});

const buildFilter = (userId, { category, from, to }) => {
  const filter = { user: userId };
  if (category && category !== 'All') filter.category = category;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(`${to}T23:59:59.999Z`);
  }
  return filter;
};

const list = asyncHandler(async (req, res) => {
  const expenses = await Expense.find(buildFilter(req.user._id, req.query)).sort({ date: -1, createdAt: -1 });
  res.json({ count: expenses.length, expenses });
});

const create = asyncHandler(async (req, res) => {
  const expense = await Expense.create({ ...req.body, user: req.user._id });
  res.status(201).json({ expense });
});

// Loads an expense only if it belongs to the logged-in user, so users can never touch each other's data.
const findOwned = (req) => Expense.findOne({ _id: req.params.id, user: req.user._id });

const update = asyncHandler(async (req, res) => {
  const expense = await findOwned(req);
  if (!expense) return res.status(404).json({ message: 'Expense not found.' });
  Object.assign(expense, req.body);
  await expense.save();
  res.json({ expense });
});

const remove = asyncHandler(async (req, res) => {
  const expense = await findOwned(req);
  if (!expense) return res.status(404).json({ message: 'Expense not found.' });
  await expense.deleteOne();
  res.json({ message: 'Expense deleted.' });
});

const summary = asyncHandler(async (req, res) => {
  const match = buildFilter(new mongoose.Types.ObjectId(req.user.id), req.query);
  const byCategory = await Expense.aggregate([
    { $match: match },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const total = byCategory.reduce((s, c) => s + c.total, 0);
  res.json({
    total: Math.round(total * 100) / 100,
    count: byCategory.reduce((s, c) => s + c.count, 0),
    byCategory: byCategory.map((c) => ({ category: c._id, total: Math.round(c.total * 100) / 100, count: c.count })),
  });
});

module.exports = { expenseSchema, list, create, update, remove, summary };
