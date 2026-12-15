import { AuditLog } from '../models/AuditLog.js';

export async function recordAudit({
  req,
  action,
  entity,
  entityId = '',
  before = null,
  after = null,
}) {
  try {
    await AuditLog.create({
      user: req?.user?.id || null,
      userEmail: req?.user?.email || 'system',
      action,
      entity,
      entityId: String(entityId),
      before,
      after,
      at: new Date(),
    });
  } catch {
    // Audit logging should never crash a business operation
  }
}
