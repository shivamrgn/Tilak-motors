import { Truck } from '../models/Truck.js';
import { Shipment } from '../models/Shipment.js';

const PUBLIC_TRUCK_PROJECTION =
  '_id registrationNumber type capacityTons dimensions status ownership images';

export async function getPublicTrucks(req, res, next) {
  try {
    const {
      type = '',
      minCapacity = '',
      maxCapacity = '',
      status = '',
      search = '',
      sort = '',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { isDeleted: false, showOnWebsite: true };

    if (type) filter.type = new RegExp(String(type).trim(), 'i');
    if (status) filter.status = status;
    if (minCapacity !== '' || maxCapacity !== '') {
      filter.capacityTons = {};
      if (minCapacity !== '') filter.capacityTons.$gte = Number(minCapacity);
      if (maxCapacity !== '') filter.capacityTons.$lte = Number(maxCapacity);
    }
    if (search) {
      const q = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ registrationNumber: q }, { type: q }];
    }

    const sortObj =
      sort === 'capacity_asc'
        ? { capacityTons: 1 }
        : sort === 'capacity_desc'
          ? { capacityTons: -1 }
          : { createdAt: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));

    const [trucks, total] = await Promise.all([
      Truck.find(filter)
        .select(PUBLIC_TRUCK_PROJECTION)
        .sort(sortObj)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Truck.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: trucks,
      pagination: { page: pageNum, limit: limitNum, total },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicTruckById(req, res, next) {
  try {
    const truck = await Truck.findOne({
      _id: req.params.id,
      isDeleted: false,
      showOnWebsite: true,
    }).select(PUBLIC_TRUCK_PROJECTION);

    if (!truck) {
      return res.status(404).json({
        success: false,
        message: 'Truck not found',
        errors: [],
      });
    }

    return res.json({ success: true, data: truck });
  } catch (err) {
    return next(err);
  }
}

function maskPhone(phone = '') {
  const s = String(phone).trim();
  if (s.length < 6) return '***';
  return `+91 ${s.slice(0, 2)}*** **${s.slice(-3)}`;
}

export async function trackPublicShipment(req, res, next) {
  try {
    const trackingId = String(req.params.trackingId || '').trim().toUpperCase();
    const shipment = await Shipment.findOne({ trackingId })
      .populate('booking')
      .populate('truck')
      .populate('driver');

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: 'No shipment found for this Tracking ID.',
        errors: [],
      });
    }

    const driverFirstName = shipment.driver?.name
      ? shipment.driver.name.split(' ')[0]
      : 'Driver';

    return res.json({
      success: true,
      data: {
        trackingId: shipment.trackingId,
        status: shipment.status,
        history: shipment.history.map((h) => ({
          status: h.status,
          note: h.note,
          at: h.at,
        })),
        pickupCity: shipment.booking?.pickup?.city || '',
        deliveryCity: shipment.booking?.delivery?.city || '',
        truckType: shipment.truck?.type || '',
        driverName: driverFirstName,
        driverPhoneMasked: maskPhone(shipment.driver?.phone || ''),
      },
    });
  } catch (err) {
    return next(err);
  }
}
