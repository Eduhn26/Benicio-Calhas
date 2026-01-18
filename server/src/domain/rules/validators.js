// src/domain/rules/validators.js
export function isObject(value, name = "value") {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw createValidationError(`${name} must be an object`);
  }
}

export function requireFields(obj, fields, context = "input") {
  isObject(obj, context);
  for (const f of fields) {
    if (!(f in obj)) throw createValidationError(`${context}.${f} is required`);
  }
}

export function positiveNumber(value, fieldName) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw createValidationError(`${fieldName} must be a number`);
  }
  if (value <= 0) throw createValidationError(`${fieldName} must be > 0`);
}

export function nonNegativeNumber(value, fieldName) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw createValidationError(`${fieldName} must be a number`);
  }
  if (value < 0) throw createValidationError(`${fieldName} must be >= 0`);
}

export function createValidationError(message) {
  const err = new Error(message);
  err.name = "ValidationError";
  err.statusCode = 422;
  return err;
}
