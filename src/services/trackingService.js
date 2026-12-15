import {
  apiClient,
  isBackendConfigured,
  isNetworkOrUnavailableError,
} from './api';
import { mockShipments } from '../mocks/data';

export async function trackShipment(trackingId) {
  const normalized = String(trackingId || '').trim().toUpperCase();

  if (isBackendConfigured()) {
    try {
      const response = await apiClient.get(
        `/shipments/track/${encodeURIComponent(normalized)}`
      );
      if (response.data?.success) {
        return response.data;
      }
    } catch (error) {
      if (error?.response?.status === 404) {
        const notFoundErr = new Error(
          error.response?.data?.message ||
            'No shipment found for this Tracking ID.'
        );
        notFoundErr.code = 'NOT_FOUND';
        throw notFoundErr;
      }
      if (!isNetworkOrUnavailableError(error)) {
        throw error;
      }
    }
  }

  await new Promise((r) => setTimeout(r, 250));
  const found = mockShipments[normalized];
  if (!found) {
    const err = new Error(
      `No shipment found with Tracking ID "${normalized}". Please check the ID and try again.`
    );
    err.code = 'NOT_FOUND';
    throw err;
  }

  return {
    success: true,
    data: found,
  };
}
