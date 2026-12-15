import { z } from 'zod';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

const optionalBool = z
  .union([z.boolean(), z.enum(['true', 'false', '1', '0', 'on', ''])])
  .optional()
  .transform((v) => v === true || v === 'true' || v === '1' || v === 'on');

const optionalNumber = z
  .union([z.number(), z.string()])
  .optional()
  .transform((v) => {
    if (v === undefined || v === null || v === '') return undefined;
    const num = Number(v);
    return Number.isNaN(num) ? NaN : num;
  });

function isTodayOrFuture(dateStr) {
  const input = new Date(dateStr);
  if (Number.isNaN(input.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(input);
  target.setHours(0, 0, 0, 0);
  return target >= today;
}

export const createBookingSchema = z
  .object({
    // Step 1: Customer
    name: z.string().trim().min(2, 'Name must be 2–60 characters').max(60),
    mobile: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
    alternateMobile: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine(
        (v) => v === '' || INDIAN_MOBILE_REGEX.test(v),
        'Alternate mobile must be a valid 10-digit Indian number'
      ),
    email: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine(
        (v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        'Enter a valid email address'
      ),
    customerType: z.enum(['Individual', 'Business']).default('Individual'),
    companyName: z.string().trim().optional().default(''),
    gstNumber: z
      .string()
      .trim()
      .toUpperCase()
      .optional()
      .default('')
      .refine(
        (v) => v === '' || GSTIN_REGEX.test(v),
        'Enter a valid 15-character GSTIN'
      ),

    // Step 2: Pickup
    pickupState: z.string().trim().min(1, 'Pickup state is required'),
    pickupCity: z.string().trim().min(1, 'Pickup city is required'),
    pickupAddress: z
      .string()
      .trim()
      .min(10, 'Pickup full address must be at least 10 characters'),
    pickupPincode: z
      .string()
      .trim()
      .regex(PINCODE_REGEX, 'Pickup pincode must be 6 digits'),
    pickupContactName: z
      .string()
      .trim()
      .min(2, 'Pickup contact name is required')
      .max(60),
    pickupContactMobile: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, 'Pickup contact mobile must be 10 digits'),

    // Step 2: Delivery
    deliveryState: z.string().trim().min(1, 'Delivery state is required'),
    deliveryCity: z.string().trim().min(1, 'Delivery city is required'),
    deliveryAddress: z
      .string()
      .trim()
      .min(10, 'Delivery full address must be at least 10 characters'),
    deliveryPincode: z
      .string()
      .trim()
      .regex(PINCODE_REGEX, 'Delivery pincode must be 6 digits'),
    deliveryContactName: z
      .string()
      .trim()
      .min(2, 'Delivery contact name is required')
      .max(60),
    deliveryContactMobile: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, 'Delivery contact mobile must be 10 digits'),

    // Schedule
    pickupDate: z
      .string()
      .trim()
      .refine(isTodayOrFuture, 'Pickup date must be today or in the future'),
    pickupTimeSlot: z
      .enum(['Morning', 'Afternoon', 'Evening', 'Flexible'])
      .default('Flexible'),
    deliveryPreference: z
      .enum(['Standard', 'Urgent', 'Flexible date'])
      .default('Standard'),
    expectedDeliveryDate: z.string().trim().optional().default(''),

    // Step 3: Goods & Truck
    goodsName: z
      .string()
      .trim()
      .min(2, 'Goods name must be 2–100 characters')
      .max(100),
    goodsCategory: z.enum([
      'Household',
      'Furniture',
      'Electronics',
      'Construction Material',
      'Industrial/Machinery',
      'Agricultural',
      'FMCG/Retail',
      'Textile',
      'Other',
    ]),
    approxWeight: z.coerce
      .number({ invalid_type_error: 'Approximate weight must be a number' })
      .positive('Approximate weight must be greater than 0'),
    unit: z.enum(['kg', 'ton']).default('ton'),
    numberOfPackages: optionalNumber.refine(
      (v) => v === undefined || (!Number.isNaN(v) && v >= 1),
      'Number of packages must be at least 1'
    ),
    goodsValue: optionalNumber.refine(
      (v) => v === undefined || (!Number.isNaN(v) && v >= 0),
      'Goods value must be 0 or more'
    ),
    truckType: z.enum([
      'Any',
      'Mini Truck',
      'Pickup',
      'LCV',
      'Open Body',
      'Container',
      'Trailer',
    ]),
    capacityRequiredTons: optionalNumber.refine(
      (v) => v === undefined || (!Number.isNaN(v) && v > 0),
      'Capacity must be greater than 0'
    ),
    truckId: z.string().trim().optional().default(''),
    loadType: z.enum(['FTL', 'PTL']).default('FTL'),
    needLoadingHelp: optionalBool,
    needInsurance: optionalBool,
    specialInstructions: z
      .string()
      .trim()
      .max(500, 'Special instructions max 500 characters')
      .optional()
      .default(''),

    // Step 4: Consent & Honeypot & Source
    consent: optionalBool.refine(
      (v) => v === true,
      'You must agree to be contacted via call/WhatsApp/email'
    ),
    website: z.string().optional().default(''),
    source: z.enum(['web', 'whatsapp', 'phone']).optional().default('web'),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.customerType === 'Business') {
      if (!data.companyName || data.companyName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['companyName'],
          message: 'Company name (2–100 chars) is required for Business accounts',
        });
      } else if (data.companyName.trim().length > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['companyName'],
          message: 'Company name must be at most 100 characters',
        });
      }
    }
  });

export const quoteRespondSchema = z
  .object({
    mobile: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, 'Valid 10-digit mobile number is required'),
    action: z.enum(['accept', 'reject']),
    reason: z.string().trim().max(300).optional().default(''),
  })
  .strict();

export const adminStatusUpdateSchema = z
  .object({
    status: z.enum([
      'Enquiry Received',
      'Quote Sent',
      'Confirmed',
      'Truck Assigned',
      'Picked Up',
      'In Transit',
      'Delivered',
      'Rejected',
      'Cancelled',
      'Expired',
    ]),
    note: z.string().trim().max(300).optional().default(''),
  })
  .strict();

export const adminCreateQuoteSchema = z
  .object({
    amount: z.coerce.number().positive('Quote amount must be greater than 0'),
    breakdown: z
      .array(
        z
          .object({
            label: z.string().trim().min(1).max(60),
            amount: z.coerce.number().min(0),
          })
          .strict()
      )
      .optional()
      .default([]),
    validUntil: z.string().trim().refine(isTodayOrFuture, 'validUntil must be today or future'),
    note: z.string().trim().max(500).optional().default(''),
  })
  .strict();

export const adminAssignSchema = z
  .object({
    truckId: z.string().trim().min(1, 'truckId is required'),
    driverId: z.string().trim().min(1, 'driverId is required'),
  })
  .strict();
