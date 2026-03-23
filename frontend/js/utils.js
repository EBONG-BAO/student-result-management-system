export function formatDate(d) { return d ? new Date(d).toLocaleDateString('en-US', {year:'numeric',month:'short',day:'numeric'}) : '—'; }
export function formatCurrency(n) { return '$' + Number(n || 0).toFixed(2).replace(/\d(?=(\d{3})+\.)/g,'$&,'); }
export function formatDateTime(d) { return d ? new Date(d).toLocaleString() : '—'; }

export function statusBadge(status, map) {
  const config = map[status] || { color: 'gray', label: status };
  return `<span class="px-2 py-1 text-xs font-medium rounded-full bg-${config.color}-100 text-${config.color}-800">${config.label || status}</span>`;
}

export function showToast(message, type = 'success') {
  const colors = { success: 'bg-green-500', error: 'bg-red-500', warning: 'bg-yellow-500', info: 'bg-blue-500' };
  const toast = document.createElement('div');
  toast.className = `fixed top-4 right-4 z-50 px-6 py-3 rounded-lg text-white text-sm font-medium shadow-lg transform transition-all duration-300 translate-x-full ${colors[type] || colors.success}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => { toast.classList.remove('translate-x-full'); });
  setTimeout(() => {
    toast.classList.add('translate-x-full');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

export function debounce(fn, delay) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}
