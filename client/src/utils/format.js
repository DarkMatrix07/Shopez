export function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    currency: 'INR',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(value || 0);
}

export function getApiError(error, fallback) {
  return error.response?.data?.message || fallback;
}
