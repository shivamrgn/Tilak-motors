import {
  apiClient,
  isBackendConfigured,
  isNetworkOrUnavailableError,
} from './api';
import { mockTrucks } from '../mocks/data';

function filterAndPaginateMockTrucks(params = {}) {
  const {
    type = '',
    minCapacity = '',
    maxCapacity = '',
    status = '',
    search = '',
    sort = '',
    page = 1,
    limit = 12,
  } = params;

  let filtered = [...mockTrucks];

  if (type) {
    filtered = filtered.filter(
      (t) =>
        t.category?.toLowerCase() === type.toLowerCase() ||
        t.type.toLowerCase().includes(type.toLowerCase())
    );
  }

  if (minCapacity !== '' && minCapacity !== undefined) {
    filtered = filtered.filter(
      (t) => t.capacityTons >= Number(minCapacity)
    );
  }

  if (maxCapacity !== '' && maxCapacity !== undefined) {
    filtered = filtered.filter(
      (t) => t.capacityTons <= Number(maxCapacity)
    );
  }

  if (status) {
    filtered = filtered.filter(
      (t) => t.status.toLowerCase() === status.toLowerCase()
    );
  }

  if (search) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.registrationNumber.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q)
    );
  }

  if (sort === 'capacity_asc') {
    filtered.sort((a, b) => a.capacityTons - b.capacityTons);
  } else if (sort === 'capacity_desc') {
    filtered.sort((a, b) => b.capacityTons - a.capacityTons);
  }

  const pageNum = Number(page) || 1;
  const limitNum = Number(limit) || 12;
  const start = (pageNum - 1) * limitNum;
  const paged = filtered.slice(start, start + limitNum);

  return {
    success: true,
    data: paged,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: filtered.length,
    },
  };
}

export async function getTrucks(params = {}) {
  if (isBackendConfigured()) {
    try {
      const response = await apiClient.get('/trucks', { params });
      if (response.data?.success) {
        return response.data;
      }
    } catch (error) {
      if (!isNetworkOrUnavailableError(error)) {
        throw error;
      }
    }
  }
  await new Promise((r) => setTimeout(r, 180));
  return filterAndPaginateMockTrucks(params);
}

export async function getTruckById(id) {
  if (isBackendConfigured()) {
    try {
      const response = await apiClient.get(`/trucks/${id}`);
      if (response.data?.success) {
        return response.data;
      }
    } catch (error) {
      if (error?.response?.status === 404) {
        return { success: false, data: null, message: 'Truck not found' };
      }
      if (!isNetworkOrUnavailableError(error)) {
        throw error;
      }
    }
  }
  await new Promise((r) => setTimeout(r, 150));
  const truck = mockTrucks.find((t) => t._id === id) || null;
  return {
    success: Boolean(truck),
    data: truck,
    message: truck ? 'OK' : 'Truck not found',
  };
}
