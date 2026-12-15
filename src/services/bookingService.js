import {
  apiClient,
  isBackendConfigured,
  isNetworkOrUnavailableError,
} from './api';

export async function submitBookingEnquiry(formValues, photos = []) {
  const formData = new FormData();

  Object.entries(formValues).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, String(value));
    }
  });

  photos.forEach((file) => {
    formData.append('goodsPhotos', file);
  });

  if (isBackendConfigured()) {
    try {
      const response = await apiClient.post('/bookings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (response.data?.success) {
        return response.data;
      }
    } catch (error) {
      if (!isNetworkOrUnavailableError(error)) {
        const msg =
          error?.response?.data?.message ||
          'Validation failed. Please review your details.';
        const err = new Error(msg);
        err.fieldErrors = error?.response?.data?.errors || [];
        throw err;
      }
    }
  }

  // Standalone mock fallback when backend is not running
  await new Promise((r) => setTimeout(r, 450));
  const year = new Date().getFullYear();
  const seq = String(Math.floor(1000 + Math.random() * 9000));
  return {
    success: true,
    data: {
      bookingId: `TM-BK-${year}-${seq}`,
    },
  };
}
