const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const isPositiveInteger = (value) => Number.isInteger(value) && value > 0;

const isFutureDateTime = (value) => {
  if (typeof value !== 'string') {
    return false;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return false;
  }

  return date.getTime() > Date.now();
};

const toISODateTime = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
};

module.exports = {
  isNonEmptyString,
  isPositiveInteger,
  isFutureDateTime,
  toISODateTime
};
