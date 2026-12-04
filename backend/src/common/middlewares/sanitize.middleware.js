const sanitizeString = (value) => {
  return value.replace(/<[^>]*>?/gm, '').trim();
};

const sanitizePayload = (payload) => {
  if (Array.isArray(payload)) {
    return payload.map(sanitizePayload);
  }

  if (payload && typeof payload === 'object') {
    return Object.keys(payload).reduce((result, key) => {
      result[key] = sanitizePayload(payload[key]);
      return result;
    }, {});
  }

  if (typeof payload === 'string') {
    return sanitizeString(payload);
  }

  return payload;
};

const sanitizeMiddleware = (req, _res, next) => {
  req.body = sanitizePayload(req.body);
  req.query = sanitizePayload(req.query);
  req.params = sanitizePayload(req.params);
  next();
};

module.exports = sanitizeMiddleware;

