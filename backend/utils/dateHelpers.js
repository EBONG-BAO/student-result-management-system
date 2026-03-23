/**
 * Format a date to YYYY-MM-DD string
 * @param {Date|string} date
 * @returns {string}
 */
function formatDate(date) {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculate the number of months between two dates
 * @param {Date|string} start
 * @param {Date|string} end
 * @returns {number}
 */
function calculateMonths(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return 0;
  const yearDiff = endDate.getFullYear() - startDate.getFullYear();
  const monthDiff = endDate.getMonth() - startDate.getMonth();
  const totalMonths = yearDiff * 12 + monthDiff;
  // Add partial month if day difference is positive
  const dayDiff = endDate.getDate() - startDate.getDate();
  return Math.max(0, dayDiff > 0 ? totalMonths + 1 : totalMonths);
}

/**
 * Check if a due date is overdue (past today)
 * @param {Date|string} dueDate
 * @returns {boolean}
 */
function isOverdue(dueDate) {
  if (!dueDate) return false;
  const due = new Date(dueDate);
  if (isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}

/**
 * Generate a reference number with prefix and count
 * @param {string} prefix - e.g. 'BK', 'PAY', 'MR'
 * @param {number} count - sequential number
 * @returns {string} e.g. 'BK-2024-001'
 */
function generateRef(prefix, count) {
  const year = new Date().getFullYear();
  const padded = String(count).padStart(3, '0');
  return `${prefix}-${year}-${padded}`;
}

module.exports = { formatDate, calculateMonths, isOverdue, generateRef };
