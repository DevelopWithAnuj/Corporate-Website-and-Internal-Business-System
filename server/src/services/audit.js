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

function serializeJson(value) {
  if (value === undefined) return null;
  const serialized = JSON.stringify(redact(value));
  if (serialized === undefined) {
    throw new TypeError('Audit JSON values must be serializable');
  }
  return serialized;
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
      return client.$executeRaw`
        INSERT INTO "audit_logs" (
          "actor_user_id",
          "action",
          "entity_type",
          "entity_id",
          "before",
          "after",
          "ip",
          "request_id"
        )
        VALUES (
          ${actorUserId}::uuid,
          ${action},
          ${entityType},
          ${entityId}::uuid,
          ${serializeJson(before)}::jsonb,
          ${serializeJson(after)}::jsonb,
          ${ip ? hashIp(ip) : null},
          ${requestId ?? null}
        )
      `;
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
