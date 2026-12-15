import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  MapPin,
  Package,
  ClipboardCheck,
  ArrowLeft,
  ArrowRight,
  Upload,
  X,
  Truck,
  Check,
  Edit2,
} from 'lucide-react';
import SEO from '../components/common/SEO';
import BookingSuccess from '../components/booking/BookingSuccess';
import { bookingFormSchema, STEP_FIELDS } from '../utils/bookingSchema';
import {
  GOODS_CATEGORIES,
  INDIAN_STATES,
  TRUCK_TYPES,
} from '../utils/indianStates';
import { getTruckById } from '../services/fleetService';
import { submitBookingEnquiry } from '../services/bookingService';
import { useToast } from '../hooks/useToast';
import { maskRegistrationNumber } from '../utils/formatters';

const DRAFT_KEY = 'tilakmotors_booking_draft_v1';

const STEPS = [
  { id: 1, title: 'Customer', shortTitle: 'Customer', icon: User },
  { id: 2, title: 'Route & Schedule', shortTitle: 'Route', icon: MapPin },
  { id: 3, title: 'Goods & Truck', shortTitle: 'Goods', icon: Package },
  { id: 4, title: 'Review & Submit', shortTitle: 'Review', icon: ClipboardCheck },
];

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-navy focus:bg-white focus:outline-none';
const labelClass = 'block text-xs sm:text-sm font-semibold text-navy mb-1';
const errorClass = 'text-xs text-danger mt-1';

function mapTruckTypeEnum(raw = '') {
  const lower = raw.toLowerCase();
  if (lower.includes('mini')) return 'Mini Truck';
  if (lower.includes('pickup')) return 'Pickup';
  if (lower.includes('lcv')) return 'LCV';
  if (lower.includes('open')) return 'Open Body';
  if (lower.includes('container')) return 'Container';
  if (lower.includes('trailer')) return 'Trailer';
  return 'Any';
}

export default function Booking() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [photos, setPhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [submittedBooking, setSubmittedBooking] = useState(null);

  const todayStr = new Date().toISOString().slice(0, 10);

  const savedDraft = (() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const queryPickup =
    searchParams.get('pickupCity') || searchParams.get('pickup') || '';
  const queryDelivery =
    searchParams.get('deliveryCity') || searchParams.get('delivery') || '';
  const queryGoods =
    searchParams.get('goodsType') || searchParams.get('goods') || '';
  const queryTruckId = searchParams.get('truckId') || '';
  const queryTruck = searchParams.get('truck') || '';

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bookingFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: savedDraft.name || '',
      mobile: savedDraft.mobile || '',
      alternateMobile: savedDraft.alternateMobile || '',
      email: savedDraft.email || '',
      customerType: savedDraft.customerType || 'Individual',
      companyName: savedDraft.companyName || '',
      gstNumber: savedDraft.gstNumber || '',

      pickupState: savedDraft.pickupState || 'Gujarat',
      pickupCity: queryPickup || savedDraft.pickupCity || '',
      pickupAddress: savedDraft.pickupAddress || '',
      pickupPincode: savedDraft.pickupPincode || '',
      pickupContactName: savedDraft.pickupContactName || '',
      pickupContactMobile: savedDraft.pickupContactMobile || '',

      deliveryState: savedDraft.deliveryState || 'Maharashtra',
      deliveryCity: queryDelivery || savedDraft.deliveryCity || '',
      deliveryAddress: savedDraft.deliveryAddress || '',
      deliveryPincode: savedDraft.deliveryPincode || '',
      deliveryContactName: savedDraft.deliveryContactName || '',
      deliveryContactMobile: savedDraft.deliveryContactMobile || '',

      pickupDate: savedDraft.pickupDate || todayStr,
      pickupTimeSlot: savedDraft.pickupTimeSlot || 'Morning',
      deliveryPreference: savedDraft.deliveryPreference || 'Standard',
      expectedDeliveryDate: savedDraft.expectedDeliveryDate || '',

      goodsName: queryGoods || savedDraft.goodsName || '',
      goodsCategory: savedDraft.goodsCategory || 'Commercial' === queryGoods ? 'FMCG/Retail' : (savedDraft.goodsCategory || 'Furniture'),
      approxWeight: savedDraft.approxWeight || '',
      unit: savedDraft.unit || 'ton',
      numberOfPackages: savedDraft.numberOfPackages || '',
      goodsValue: savedDraft.goodsValue || '',
      truckType: queryTruck
        ? mapTruckTypeEnum(queryTruck)
        : savedDraft.truckType || 'Any',
      capacityRequiredTons: savedDraft.capacityRequiredTons || '',
      truckId: queryTruckId || savedDraft.truckId || '',
      loadType: savedDraft.loadType || 'FTL',
      needLoadingHelp: savedDraft.needLoadingHelp || false,
      needInsurance: savedDraft.needInsurance || false,
      specialInstructions: savedDraft.specialInstructions || '',
      consent: false,
      website: '',
    },
  });

  const allValues = watch();
  const customerType = watch('customerType');

  // Autosave to localStorage
  useEffect(() => {
    try {
      const { consent: _c, website: _w, ...toSave } = allValues;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [allValues]);

  // Fetch selected truck if truckId in query params
  useEffect(() => {
    if (!queryTruckId) return;
    let active = true;
    getTruckById(queryTruckId)
      .then((res) => {
        if (active && res?.success && res.data) {
          setSelectedTruck(res.data);
          setValue('truckType', mapTruckTypeEnum(res.data.type));
          setValue('truckId', res.data._id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [queryTruckId, setValue]);

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      photoPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photoPreviews]);

  const handlePhotoChange = (e) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;

    const combined = [...photos];
    const previews = [...photoPreviews];

    for (const file of selected) {
      if (combined.length >= 5) {
        showToast('Maximum 5 photos allowed.', 'error');
        break;
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        showToast(`${file.name}: Only JPG, PNG, or WebP allowed.`, 'error');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast(`${file.name}: File must be under 5 MB.`, 'error');
        continue;
      }
      combined.push(file);
      previews.push(URL.createObjectURL(file));
    }

    setPhotos(combined);
    setPhotoPreviews(previews);
    e.target.value = '';
  };

  const removePhoto = (index) => {
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNext = async () => {
    const valid = await trigger(STEP_FIELDS[step]);
    if (valid) {
      setStep((s) => Math.min(4, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onSubmit = async (data) => {
    try {
      const res = await submitBookingEnquiry(data, photos);
      if (res?.success) {
        localStorage.removeItem(DRAFT_KEY);
        setSubmittedBooking({
          bookingId: res.data.bookingId,
          summary: data,
        });
        showToast('Booking enquiry submitted!', 'success');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      showToast(err?.message || 'Submission failed. Please check details.', 'error');
    }
  };

  return (
    <>
      <SEO
        title="Book a Truck — Free Transport Quote"
        description="Submit your pickup, delivery, and goods details to get a transparent truck transport quote from TilakMotors."
        path="/book"
      />

      <section className="bg-navy text-white py-8 sm:py-10 print:hidden">
        <div className="container-app max-w-4xl">
          <span className="text-xs font-bold uppercase tracking-wider text-amber">
            No Upfront Payment Required
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Request a Truck Quote
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            Submit your enquiry in 4 quick steps — our team will call or
            WhatsApp you with the best rate.
          </p>
        </div>
      </section>

      <section className="py-8 sm:py-12 bg-surface">
        <div className="container-app max-w-4xl">
          {submittedBooking ? (
            <BookingSuccess
              bookingId={submittedBooking.bookingId}
              summary={submittedBooking.summary}
            />
          ) : (
            <div className="space-y-6">
              {/* Selected Truck Summary Card if truckId provided */}
              {selectedTruck && (
                <div className="bg-white rounded-xl border border-amber/40 p-4 shadow-soft flex items-center gap-4">
                  <img
                    src={selectedTruck.images?.[0] || '/images/trucks/hero-truck.svg'}
                    alt={selectedTruck.type}
                    className="h-14 w-20 rounded-lg object-cover bg-navy-50 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
                      Selected Truck
                    </p>
                    <p className="font-heading text-base font-bold text-navy truncate">
                      {selectedTruck.type} ({selectedTruck.capacityTons} Ton)
                    </p>
                    <p className="text-xs font-mono text-slate-500">
                      {maskRegistrationNumber(selectedTruck.registrationNumber)}
                    </p>
                  </div>
                </div>
              )}

              {/* Progress Bar */}
              <nav aria-label="Booking progress" className="bg-white rounded-xl border border-slate-200 p-4 shadow-soft">
                <ol className="grid grid-cols-4 gap-2">
                  {STEPS.map((item) => {
                    const Icon = item.icon;
                    const isDone = step > item.id;
                    const isCurrent = step === item.id;
                    return (
                      <li key={item.id} className="flex flex-col items-center text-center">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                            isDone
                              ? 'bg-success text-white'
                              : isCurrent
                                ? 'bg-amber text-navy ring-4 ring-amber-100'
                                : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {isDone ? (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                        <span
                          className={`mt-1.5 text-[11px] sm:text-xs font-semibold ${
                            isCurrent ? 'text-navy' : 'text-slate-500'
                          }`}
                        >
                          <span className="sm:hidden">{item.shortTitle}</span>
                          <span className="hidden sm:inline">{item.title}</span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              {/* Form Card */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="bg-white rounded-xl border border-slate-200 p-5 sm:p-8 shadow-soft"
              >
                {/* Honeypot */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  {...register('website')}
                  className="hidden"
                />

                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <h2 className="font-heading text-xl font-bold text-navy border-b border-slate-100 pb-3">
                        Step 1: Customer Details
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="name" className={labelClass}>
                            Full Name *
                          </label>
                          <input
                            id="name"
                            type="text"
                            {...register('name')}
                            placeholder="e.g. Ramesh Patel"
                            className={inputClass}
                          />
                          {errors.name && (
                            <p className={errorClass}>{errors.name.message}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="mobile" className={labelClass}>
                            Mobile Number (10 digits) *
                          </label>
                          <input
                            id="mobile"
                            type="tel"
                            maxLength={10}
                            {...register('mobile')}
                            placeholder="9876500001"
                            className={inputClass}
                          />
                          {errors.mobile && (
                            <p className={errorClass}>{errors.mobile.message}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="alternateMobile" className={labelClass}>
                            Alternate Mobile (Optional)
                          </label>
                          <input
                            id="alternateMobile"
                            type="tel"
                            maxLength={10}
                            {...register('alternateMobile')}
                            placeholder="Optional 10-digit number"
                            className={inputClass}
                          />
                          {errors.alternateMobile && (
                            <p className={errorClass}>
                              {errors.alternateMobile.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="email" className={labelClass}>
                            Email Address (Optional)
                          </label>
                          <input
                            id="email"
                            type="email"
                            {...register('email')}
                            placeholder="ramesh@example.com"
                            className={inputClass}
                          />
                          {errors.email && (
                            <p className={errorClass}>{errors.email.message}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <span className={labelClass}>Customer Type *</span>
                        <div className="grid grid-cols-2 gap-3 mt-1">
                          {['Individual', 'Business'].map((type) => (
                            <label
                              key={type}
                              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold cursor-pointer transition-colors ${
                                customerType === type
                                  ? 'border-navy bg-navy-50 text-navy'
                                  : 'border-slate-200 bg-surface text-slate-600'
                              }`}
                            >
                              <input
                                type="radio"
                                value={type}
                                {...register('customerType')}
                                className="sr-only"
                              />
                              <span>{type}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {customerType === 'Business' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                          <div>
                            <label htmlFor="companyName" className={labelClass}>
                              Company Name *
                            </label>
                            <input
                              id="companyName"
                              type="text"
                              {...register('companyName')}
                              placeholder="e.g. Patel Traders Pvt Ltd"
                              className={inputClass}
                            />
                            {errors.companyName && (
                              <p className={errorClass}>
                                {errors.companyName.message}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="gstNumber" className={labelClass}>
                              GST Number (Optional)
                            </label>
                            <input
                              id="gstNumber"
                              type="text"
                              maxLength={15}
                              {...register('gstNumber')}
                              placeholder="24AABCS1429B1Z5"
                              className={`${inputClass} uppercase`}
                            />
                            {errors.gstNumber && (
                              <p className={errorClass}>
                                {errors.gstNumber.message}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <h2 className="font-heading text-xl font-bold text-navy border-b border-slate-100 pb-3">
                        Step 2: Pickup, Delivery &amp; Schedule
                      </h2>

                      {/* Pickup */}
                      <div className="rounded-xl bg-surface border border-slate-200 p-4 space-y-3">
                        <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-amber-700">
                          Pickup Location
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label htmlFor="pickupState" className={labelClass}>
                              State *
                            </label>
                            <select
                              id="pickupState"
                              {...register('pickupState')}
                              className={inputClass}
                            >
                              <option value="">Select state</option>
                              {INDIAN_STATES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            {errors.pickupState && (
                              <p className={errorClass}>
                                {errors.pickupState.message}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="pickupCity" className={labelClass}>
                              City *
                            </label>
                            <input
                              id="pickupCity"
                              type="text"
                              {...register('pickupCity')}
                              placeholder="e.g. Ahmedabad"
                              className={inputClass}
                            />
                            {errors.pickupCity && (
                              <p className={errorClass}>
                                {errors.pickupCity.message}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="pickupPincode" className={labelClass}>
                              Pincode *
                            </label>
                            <input
                              id="pickupPincode"
                              type="text"
                              maxLength={6}
                              {...register('pickupPincode')}
                              placeholder="380001"
                              className={inputClass}
                            />
                            {errors.pickupPincode && (
                              <p className={errorClass}>
                                {errors.pickupPincode.message}
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="pickupAddress" className={labelClass}>
                            Full Address *
                          </label>
                          <input
                            id="pickupAddress"
                            type="text"
                            {...register('pickupAddress')}
                            placeholder="House/Plot No, Street, Landmark (min 10 chars)"
                            className={inputClass}
                          />
                          {errors.pickupAddress && (
                            <p className={errorClass}>
                              {errors.pickupAddress.message}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="pickupContactName" className={labelClass}>
                              Contact Person Name *
                            </label>
                            <input
                              id="pickupContactName"
                              type="text"
                              {...register('pickupContactName')}
                              placeholder="Pickup contact person"
                              className={inputClass}
                            />
                            {errors.pickupContactName && (
                              <p className={errorClass}>
                                {errors.pickupContactName.message}
                              </p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="pickupContactMobile" className={labelClass}>
                              Contact Person Mobile *
                            </label>
                            <input
                              id="pickupContactMobile"
                              type="tel"
                              maxLength={10}
                              {...register('pickupContactMobile')}
                              placeholder="9876500001"
                              className={inputClass}
                            />
                            {errors.pickupContactMobile && (
                              <p className={errorClass}>
                                {errors.pickupContactMobile.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Delivery */}
                      <div className="rounded-xl bg-surface border border-slate-200 p-4 space-y-3">
                        <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-navy">
                          Delivery Location
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label htmlFor="deliveryState" className={labelClass}>
                              State *
                            </label>
                            <select
                              id="deliveryState"
                              {...register('deliveryState')}
                              className={inputClass}
                            >
                              <option value="">Select state</option>
                              {INDIAN_STATES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            {errors.deliveryState && (
                              <p className={errorClass}>
                                {errors.deliveryState.message}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="deliveryCity" className={labelClass}>
                              City *
                            </label>
                            <input
                              id="deliveryCity"
                              type="text"
                              {...register('deliveryCity')}
                              placeholder="e.g. Pune"
                              className={inputClass}
                            />
                            {errors.deliveryCity && (
                              <p className={errorClass}>
                                {errors.deliveryCity.message}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="deliveryPincode" className={labelClass}>
                              Pincode *
                            </label>
                            <input
                              id="deliveryPincode"
                              type="text"
                              maxLength={6}
                              {...register('deliveryPincode')}
                              placeholder="411001"
                              className={inputClass}
                            />
                            {errors.deliveryPincode && (
                              <p className={errorClass}>
                                {errors.deliveryPincode.message}
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="deliveryAddress" className={labelClass}>
                            Full Address *
                          </label>
                          <input
                            id="deliveryAddress"
                            type="text"
                            {...register('deliveryAddress')}
                            placeholder="Plot/Shop No, Area, Landmark (min 10 chars)"
                            className={inputClass}
                          />
                          {errors.deliveryAddress && (
                            <p className={errorClass}>
                              {errors.deliveryAddress.message}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="deliveryContactName" className={labelClass}>
                              Contact Person Name *
                            </label>
                            <input
                              id="deliveryContactName"
                              type="text"
                              {...register('deliveryContactName')}
                              placeholder="Delivery contact person"
                              className={inputClass}
                            />
                            {errors.deliveryContactName && (
                              <p className={errorClass}>
                                {errors.deliveryContactName.message}
                              </p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="deliveryContactMobile" className={labelClass}>
                              Contact Person Mobile *
                            </label>
                            <input
                              id="deliveryContactMobile"
                              type="tel"
                              maxLength={10}
                              {...register('deliveryContactMobile')}
                              placeholder="9876500099"
                              className={inputClass}
                            />
                            {errors.deliveryContactMobile && (
                              <p className={errorClass}>
                                {errors.deliveryContactMobile.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Schedule */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                          <label htmlFor="pickupDate" className={labelClass}>
                            Pickup Date *
                          </label>
                          <input
                            id="pickupDate"
                            type="date"
                            min={todayStr}
                            {...register('pickupDate')}
                            className={inputClass}
                          />
                          {errors.pickupDate && (
                            <p className={errorClass}>
                              {errors.pickupDate.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="pickupTimeSlot" className={labelClass}>
                            Time Slot
                          </label>
                          <select
                            id="pickupTimeSlot"
                            {...register('pickupTimeSlot')}
                            className={inputClass}
                          >
                            {['Morning', 'Afternoon', 'Evening', 'Flexible'].map(
                              (slot) => (
                                <option key={slot} value={slot}>
                                  {slot}
                                </option>
                              )
                            )}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="deliveryPreference" className={labelClass}>
                            Delivery Preference
                          </label>
                          <select
                            id="deliveryPreference"
                            {...register('deliveryPreference')}
                            className={inputClass}
                          >
                            {['Standard', 'Urgent', 'Flexible date'].map((pref) => (
                              <option key={pref} value={pref}>
                                {pref}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="expectedDeliveryDate" className={labelClass}>
                            Expected Date (Opt.)
                          </label>
                          <input
                            id="expectedDeliveryDate"
                            type="date"
                            min={todayStr}
                            {...register('expectedDeliveryDate')}
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step-3"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <h2 className="font-heading text-xl font-bold text-navy border-b border-slate-100 pb-3">
                        Step 3: Goods &amp; Truck Details
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="goodsName" className={labelClass}>
                            Goods Name *
                          </label>
                          <input
                            id="goodsName"
                            type="text"
                            {...register('goodsName')}
                            placeholder="e.g. Household furniture, Machinery"
                            className={inputClass}
                          />
                          {errors.goodsName && (
                            <p className={errorClass}>
                              {errors.goodsName.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="goodsCategory" className={labelClass}>
                            Goods Category *
                          </label>
                          <select
                            id="goodsCategory"
                            {...register('goodsCategory')}
                            className={inputClass}
                          >
                            {GOODS_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="approxWeight" className={labelClass}>
                            Approximate Weight *
                          </label>
                          <div className="flex gap-2">
                            <input
                              id="approxWeight"
                              type="number"
                              step="0.01"
                              min="0.01"
                              {...register('approxWeight')}
                              placeholder="1.2"
                              className={inputClass}
                            />
                            <select
                              aria-label="Weight unit"
                              {...register('unit')}
                              className="w-24 rounded-xl border border-slate-200 bg-surface px-2.5 py-2.5 text-sm font-semibold text-navy"
                            >
                              <option value="ton">ton</option>
                              <option value="kg">kg</option>
                            </select>
                          </div>
                          {errors.approxWeight && (
                            <p className={errorClass}>
                              {errors.approxWeight.message}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="numberOfPackages" className={labelClass}>
                              Packages (Opt.)
                            </label>
                            <input
                              id="numberOfPackages"
                              type="number"
                              min="1"
                              {...register('numberOfPackages')}
                              placeholder="e.g. 25"
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label htmlFor="goodsValue" className={labelClass}>
                              Value ₹ (Opt.)
                            </label>
                            <input
                              id="goodsValue"
                              type="number"
                              min="0"
                              {...register('goodsValue')}
                              placeholder="For insurance"
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="truckType" className={labelClass}>
                            Preferred Truck Type *
                          </label>
                          <select
                            id="truckType"
                            {...register('truckType')}
                            className={inputClass}
                          >
                            {TRUCK_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="loadType" className={labelClass}>
                            Load Type *
                          </label>
                          <select
                            id="loadType"
                            {...register('loadType')}
                            className={inputClass}
                          >
                            <option value="FTL">Full Truck Load (FTL)</option>
                            <option value="PTL">Part Truck Load (PTL)</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-5 pt-1">
                        <label className="inline-flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
                          <input
                            type="checkbox"
                            {...register('needLoadingHelp')}
                            className="h-4 w-4 rounded border-slate-300 text-amber focus:ring-amber"
                          />
                          <span>Need loading / unloading help</span>
                        </label>
                        <label className="inline-flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
                          <input
                            type="checkbox"
                            {...register('needInsurance')}
                            className="h-4 w-4 rounded border-slate-300 text-amber focus:ring-amber"
                          />
                          <span>Need optional goods insurance</span>
                        </label>
                      </div>

                      <div>
                        <label htmlFor="specialInstructions" className={labelClass}>
                          Special Instructions (Optional, max 500 chars)
                        </label>
                        <textarea
                          id="specialInstructions"
                          rows={3}
                          maxLength={500}
                          {...register('specialInstructions')}
                          placeholder="Fragile items, narrow road at pickup, floor details, etc."
                          className={inputClass}
                        />
                        {errors.specialInstructions && (
                          <p className={errorClass}>
                            {errors.specialInstructions.message}
                          </p>
                        )}
                      </div>

                      {/* Photo Upload */}
                      <div>
                        <span className={labelClass}>
                          Goods Photos (Optional, up to 5 images, max 5 MB each)
                        </span>
                        <label className="mt-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-surface p-5 text-center cursor-pointer hover:border-amber transition-colors">
                          <Upload className="h-6 w-6 text-amber-600 mb-1.5" aria-hidden="true" />
                          <span className="text-sm font-semibold text-navy">
                            Tap to upload JPG, PNG, or WebP
                          </span>
                          <span className="text-xs text-slate-500 mt-0.5">
                            {photos.length}/5 selected
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            onChange={handlePhotoChange}
                            className="sr-only"
                          />
                        </label>

                        {photoPreviews.length > 0 && (
                          <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-3">
                            {photoPreviews.map((src, idx) => (
                              <div
                                key={src}
                                className="relative rounded-lg overflow-hidden border border-slate-200 h-20 bg-slate-100"
                              >
                                <img
                                  src={src}
                                  alt={`Goods preview ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => removePhoto(idx)}
                                  aria-label={`Remove photo ${idx + 1}`}
                                  className="absolute top-1 right-1 rounded-full bg-navy/80 p-1 text-white hover:bg-danger"
                                >
                                  <X className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div
                      key="step-4"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      <h2 className="font-heading text-xl font-bold text-navy border-b border-slate-100 pb-3">
                        Step 4: Review &amp; Submit
                      </h2>

                      {/* Section 1 Summary */}
                      <div className="rounded-xl bg-surface border border-slate-200 p-4 text-sm">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-heading font-bold text-navy">
                            Customer Details
                          </h3>
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                          >
                            <Edit2 className="h-3 w-3" aria-hidden="true" />
                            Edit
                          </button>
                        </div>
                        <p className="text-slate-700">
                          {allValues.name} • {allValues.mobile}{' '}
                          {allValues.email ? `• ${allValues.email}` : ''}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {allValues.customerType}
                          {allValues.customerType === 'Business' &&
                          allValues.companyName
                            ? ` — ${allValues.companyName}`
                            : ''}
                        </p>
                      </div>

                      {/* Section 2 Summary */}
                      <div className="rounded-xl bg-surface border border-slate-200 p-4 text-sm">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-heading font-bold text-navy">
                            Pickup, Delivery &amp; Schedule
                          </h3>
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                          >
                            <Edit2 className="h-3 w-3" aria-hidden="true" />
                            Edit
                          </button>
                        </div>
                        <p className="text-slate-700">
                          <strong>From:</strong> {allValues.pickupAddress},{' '}
                          {allValues.pickupCity}, {allValues.pickupState} –{' '}
                          {allValues.pickupPincode}
                        </p>
                        <p className="text-slate-700 mt-1">
                          <strong>To:</strong> {allValues.deliveryAddress},{' '}
                          {allValues.deliveryCity}, {allValues.deliveryState} –{' '}
                          {allValues.deliveryPincode}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Pickup: {allValues.pickupDate} ({allValues.pickupTimeSlot}) •{' '}
                          {allValues.deliveryPreference}
                        </p>
                      </div>

                      {/* Section 3 Summary */}
                      <div className="rounded-xl bg-surface border border-slate-200 p-4 text-sm">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-heading font-bold text-navy">
                            Goods &amp; Truck
                          </h3>
                          <button
                            type="button"
                            onClick={() => setStep(3)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                          >
                            <Edit2 className="h-3 w-3" aria-hidden="true" />
                            Edit
                          </button>
                        </div>
                        <p className="text-slate-700">
                          {allValues.goodsName} ({allValues.goodsCategory}) •{' '}
                          {allValues.approxWeight} {allValues.unit}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Truck: {allValues.truckType} • {allValues.loadType} •{' '}
                          {photos.length} photo(s)
                        </p>
                      </div>

                      {/* Consent */}
                      <div>
                        <label className="flex items-start gap-2.5 text-sm text-navy cursor-pointer">
                          <input
                            type="checkbox"
                            {...register('consent')}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber focus:ring-amber"
                          />
                          <span>
                            I agree to be contacted by TilakMotors via call,
                            WhatsApp, or email regarding this transport quote.
                          </span>
                        </label>
                        {errors.consent && (
                          <p className={errorClass}>{errors.consent.message}</p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Navigation Buttons */}
                <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-navy hover:bg-slate-50 transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber px-6 py-2.5 text-sm font-bold text-navy hover:bg-amber-400 transition-colors shadow-sm"
                    >
                      <span>Next</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm sm:text-base font-bold text-white hover:bg-navy-700 transition-colors disabled:opacity-60 shadow-sm"
                    >
                      <Truck className="h-4 w-4 text-amber" aria-hidden="true" />
                      <span>
                        {isSubmitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
                      </span>
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
