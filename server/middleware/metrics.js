const { httpRequestDuration, httpRequestTotal, activeConnections } = require('../metrics');

function metricsMiddleware(req, res, next) {
  activeConnections.inc();
  const start = Date.now();

  res.on('finish', () => {
    activeConnections.dec();
    const route = req.route?.path || req.path.replace(/\/\d+/g, '/:id');
    const labels = { method: req.method, route, status_code: res.statusCode };
    httpRequestDuration.observe(labels, Date.now() - start);
    httpRequestTotal.inc(labels);
  });

  next();
}

module.exports = metricsMiddleware;
