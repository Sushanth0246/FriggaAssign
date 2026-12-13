const router = require('express').Router();
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { expenseSchema, list, create, update, remove, summary } = require('../controllers/expenses');

router.use(protect);
router.get('/summary', summary); // must be declared before '/:id'
router.route('/').get(list).post(validate(expenseSchema), create);
router.route('/:id').put(validate(expenseSchema), update).delete(remove);

module.exports = router;
