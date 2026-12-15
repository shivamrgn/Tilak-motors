import { Router } from 'express';
import {
  getDashboardStats,
  listQuotes,
  getSuggestedQuotePrice,
  listAdminTrucks,
  createTruck,
  updateTruck,
  deleteTruck,
  listAdminDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
  listShipments,
  getShipmentById,
  updateShipmentStatus,
  listCustomers,
  getCustomerById,
  upsertCustomer,
  exportCustomersCsv,
  listRateCards,
  upsertRateCard,
  deleteRateCard,
  listPayments,
  createPayment,
  updatePayment,
  getReportsSummary,
  getSettings,
  updateSettings,
  listUsers,
  createUser,
  updateUser,
  listAuditLogs,
} from '../controllers/adminController.js';
import { requireAdminAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAdminAuth);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// Quotes
router.get('/quotes', listQuotes);
router.get('/quotes/suggest-price', getSuggestedQuotePrice);

// Trucks (Delete is Owner-only)
router.get('/trucks', listAdminTrucks);
router.post('/trucks', createTruck);
router.patch('/trucks/:id', updateTruck);
router.delete('/trucks/:id', requireRole('admin'), deleteTruck);

// Drivers (Delete is Owner-only)
router.get('/drivers', listAdminDrivers);
router.post('/drivers', createDriver);
router.patch('/drivers/:id', updateDriver);
router.delete('/drivers/:id', requireRole('admin'), deleteDriver);

// Shipments
router.get('/shipments', listShipments);
router.get('/shipments/:id', getShipmentById);
router.patch('/shipments/:id/status', updateShipmentStatus);

// Customers
router.get('/customers', listCustomers);
router.get('/customers/export/csv', exportCustomersCsv);
router.get('/customers/:id', getCustomerById);
router.post('/customers', upsertCustomer);
router.patch('/customers/:id', upsertCustomer);

// Pricing (Owner only)
router.get('/pricing', requireRole('admin'), listRateCards);
router.post('/pricing', requireRole('admin'), upsertRateCard);
router.delete('/pricing/:id', requireRole('admin'), deleteRateCard);

// Payments
router.get('/payments', listPayments);
router.post('/payments', createPayment);
router.patch('/payments/:id', updatePayment);

// Reports (Owner only)
router.get('/reports/summary', requireRole('admin'), getReportsSummary);

// Settings, Users & Audit Logs (Owner only)
router.get('/settings', requireRole('admin'), getSettings);
router.patch('/settings', requireRole('admin'), updateSettings);
router.get('/users', requireRole('admin'), listUsers);
router.post('/users', requireRole('admin'), createUser);
router.patch('/users/:id', requireRole('admin'), updateUser);
router.get('/audit-logs', requireRole('admin'), listAuditLogs);

export default router;
