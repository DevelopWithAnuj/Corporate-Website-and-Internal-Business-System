import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../utils/errors.js';

export const CUSTOMER_PROJECT_STATUSES = Object.freeze([
  'enquiry_received',
  'site_survey_scheduled',
  'site_survey_completed',
  'proposal_sent',
  'approved',
  'installation_scheduled',
  'installation_in_progress',
  'testing',
  'completed',
  'on_hold',
]);

const PROJECT_SELECT = {
  id: true,
  title: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  customer: { select: { id: true, email: true, fullName: true } },
  updates: {
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      status: true,
      message: true,
      createdAt: true,
    },
  },
};

function assertStaff(actor) {
  if (!['super_admin', 'admin'].includes(actor?.role)) {
    throw new ForbiddenError('Only authorized staff can manage projects.');
  }
}

export function createCustomerProjectService({ db, auditService }) {
  return Object.freeze({
    async listForCustomer(customerId) {
      return db.customerProject.findMany({
        where: { customerId },
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        select: PROJECT_SELECT,
      });
    },

    async listForStaff(actor) {
      assertStaff(actor);
      return db.customerProject.findMany({
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        select: PROJECT_SELECT,
      });
    },

    async create(actor, { customerEmail, title }, context = {}) {
      assertStaff(actor);
      const email = customerEmail.trim().toLowerCase();
      const customer = await db.profile.findFirst({
        where: {
          email: { equals: email, mode: 'insensitive' },
          role: 'customer',
          isActive: true,
        },
        select: { id: true },
      });
      if (!customer) throw new NotFoundError('Active customer not found.');

      return db.$transaction(async (transaction) => {
        const project = await transaction.customerProject.create({
          data: {
            customerId: customer.id,
            title: title.trim(),
            status: 'enquiry_received',
            createdBy: actor.id,
          },
          select: PROJECT_SELECT,
        });
        await transaction.customerProjectUpdate.create({
          data: {
            projectId: project.id,
            status: 'enquiry_received',
            createdBy: actor.id,
          },
        });
        const saved = await transaction.customerProject.findUnique({
          where: { id: project.id },
          select: PROJECT_SELECT,
        });
        await auditService.record(
          {
            actorUserId: actor.id,
            action: 'customer.project.created',
            entityType: 'customer_project',
            entityId: project.id,
            after: { customerId: customer.id, status: project.status },
            ...context,
          },
          transaction,
        );
        return saved;
      });
    },

    async updateStatus(actor, projectId, { status, message }, context = {}) {
      assertStaff(actor);
      if (!CUSTOMER_PROJECT_STATUSES.includes(status)) {
        throw new ValidationError('Choose a valid project status.');
      }

      return db.$transaction(async (transaction) => {
        const before = await transaction.customerProject.findUnique({
          where: { id: projectId },
          select: { id: true, status: true },
        });
        if (!before) throw new NotFoundError('Customer project not found.');

        await transaction.customerProject.update({
          where: { id: projectId },
          data: { status },
          select: PROJECT_SELECT,
        });
        await transaction.customerProjectUpdate.create({
          data: {
            projectId,
            status,
            message: message?.trim() || null,
            createdBy: actor.id,
          },
        });
        const saved = await transaction.customerProject.findUnique({
          where: { id: projectId },
          select: PROJECT_SELECT,
        });
        await auditService.record(
          {
            actorUserId: actor.id,
            action: 'customer.project.status_changed',
            entityType: 'customer_project',
            entityId: projectId,
            before: { status: before.status },
            after: { status, message: message?.trim() || null },
            ...context,
          },
          transaction,
        );
        return saved;
      });
    },
  });
}
