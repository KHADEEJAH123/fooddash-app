const { AppError } = require('../utils/errors');

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      // Zod v4 uses `issues`; v3 used `errors` — support both
      const rawIssues = result.error.issues ?? result.error.errors ?? [];
      const details = rawIssues.map(e => ({ field: e.path.join('.'), message: e.message }));
      return next(new AppError(400, 'VALIDATION_ERROR', 'Validation failed', details));
    }
    req.body = result.data;
    next();
  };
}

module.exports = { validate };
