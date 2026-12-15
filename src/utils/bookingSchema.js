import { z } from 'zod';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

function isTodayOrFuture(dateStr) {
  if (!dateStr) return false;
  const input = new Date(dateStr);
  if (Number.isNaN(input.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(input);
  target.setHours(0, 0, 0, 0);
  return target >= today;
}

export const bookingFormSchema = z
  .object({
    // Step 1
    name: z
      .string()
      .trim()
      .min(2, 'Name must be 2–60 characters')
      .max(60, 'Name must be at most 60 characters'),
    mobile: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile (starts 6–9)'),
    alternateMobile: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine(
        (v) => v === '' || INDIAN_MOBILE_REGEX.test(v),
        'Alternate mobile must be 10 digits starting 6–9'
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
    customerType: z.enum(['Individual', 'Business']),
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

    // Step 2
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
      .min(2, 'Contact person name is required')
      .max(60),
    pickupContactMobile: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, 'Valid 10-digit mobile required'),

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
      .min(2, 'Contact person name is required')
      .max(60),
    deliveryContactMobile: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, 'Valid 10-digit mobile required'),

    pickupDate: z
      .string()
      .trim()
      .refine(isTodayOrFuture, 'Pickup date must be today or in the future'),
    pickupTimeSlot: z.enum(['Morning', 'Afternoon', 'Evening', 'Flexible']),
    deliveryPreference: z.enum(['Standard', 'Urgent', 'Flexible date']),
    expectedDeliveryDate: z.string().trim().optional().default(''),

    // Step 3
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
      .number({ invalid_type_error: 'Enter approximate weight' })
      .positive('Weight must be greater than 0'),
    unit: z.enum(['kg', 'ton']),
    numberOfPackages: z
      .union([z.string(), z.number()])
      .optional()
      .default(''),
    goodsValue: z
      .union([z.string(), z.number()])
      .optional()
      .default(''),
    truckType: z.enum([
      'Any',
      'Mini Truck',
      'Pickup',
      'LCV',
      'Open Body',
      'Container',
      'Trailer',
    ]),
    capacityRequiredTons: z
      .union([z.string(), z.number()])
      .optional()
      .default(''),
    truckId: z.string().optional().default(''),
    loadType: z.enum(['FTL', 'PTL']),
    needLoadingHelp: z.boolean().default(false),
    needInsurance: z.boolean().default(false),
    specialInstructions: z
      .string()
      .trim()
      .max(500, 'Maximum 500 characters allowed')
      .optional()
      .default(''),

    // Step 4
    consent: z
      .boolean()
      .refine((v) => v === true, 'Please agree to be contacted by our team'),
    website: z.string().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.customerType === 'Business') {
      if (!data.companyName || data.companyName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['companyName'],
          message: 'Company name (2–100 chars) is required for Business',
        });
      }
    }
  });

export const STEP_FIELDS = {
  1: [
    'name',
    'mobile',
    'alternateMobile',
    'email',
    'customerType',
    'companyName',
    'gstNumber',
  ],
  2: [
    'pickupState',
    'pickupCity',
    'pickupAddress',
    'pickupPincode',
    'pickupContactName',
    'pickupContactMobile',
    'deliveryState',
    'deliveryCity',
    'deliveryAddress',
    'deliveryPincode',
    'deliveryContactName',
    'deliveryContactMobile',
    'pickupDate',
    'pickupTimeSlot',
    'deliveryPreference',
  ],
  3: [
    'goodsName',
    'goodsCategory',
    'approxWeight',
    'unit',
    'truckType',
    'loadType',
    'specialInstructions',
  ],
  4: ['consent'],
};
