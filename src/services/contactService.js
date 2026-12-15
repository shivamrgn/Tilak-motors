import {
  apiClient,
  isBackendConfigured,
  isNetworkOrUnavailableError,
} from './api';

export async function submitContactForm(payload) {
  if (isBackendConfigured()) {
    try {
      const response = await apiClient.post('/contact', payload);
      if (response.data?.success) {
        return response.data;
      }
    } catch (error) {
      if (!isNetworkOrUnavailableError(error)) {
        throw error;
      }
    }
  }

  await new Promise((r) => setTimeout(r, 350));
  return {
    success: true,
    message:
      'Thank you! Your enquiry has been received. Our team will contact you shortly.',
  };
}
