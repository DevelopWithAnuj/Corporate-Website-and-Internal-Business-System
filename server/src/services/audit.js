const SENSITIVE_KEY =
  /password|token|secret|authorization|cookie|email|phone|full.?name|address|personal/i;

function redact(value) {
  if (Array.isArray(value)) return value.map(redact);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      SENSITIVE_KEY.test(key) ? '[REDACTED]' : redact(item),
    ]),
  );
}

export function createAuditService({ db, hashIp }) {
  if (typeof hashIp !== 'function') {
    throw new Error('Audit service requires an IP hashing function');
  }

  return Object.freeze({
    async record(
      {
        actorUserId = null,
        action,
        entityType,
        entityId = null,
        before,
        after,
        ip,
        requestId,
      },
      client = db,
    ) {
      return client.auditLog.create({
        data: {
          actorUserId,
          action,
          entityType,
          entityId,
          before: before === undefined ? undefined : redact(before),
          after: after === undefined ? undefined : redact(after),
          ip: ip ? hashIp(ip) : undefined,
          requestId,
        },
      });
    },
    async list({ page, pageSize, action, entityType, from, to }) {
      const where = {
        ...(action && { action }),
        ...(entityType && { entityType }),
        ...((from || to) && {
          createdAt: {
            ...(from && { gte: from }),
            ...(to && { lte: to }),
          },
        }),
      };
      const [entries, total] = await Promise.all([
        db.auditLog.findMany({
          where,
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          skip: (page - 1) * pageSize,
          take: pageSize,
          select: {
            id: true,
            actorUserId: true,
            action: true,
            entityType: true,
            entityId: true,
            before: true,
            after: true,
            ip: true,
            requestId: true,
            createdAt: true,
          },
        }),
        db.auditLog.count({ where }),
      ]);
      return {
        entries,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      };
    },
  });
}
