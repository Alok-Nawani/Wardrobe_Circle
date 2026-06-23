/**
 * Standardized API success response wrapper.
 */
class ApiResponse {
  /**
   * @param {number} statusCode
   * @param {*}      data
   * @param {string} message
   * @param {Object} pagination  - optional { page, limit, total, pages }
   */
  constructor(statusCode, data, message = 'Success', pagination = null) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    if (pagination) this.pagination = pagination;
  }
}

export default ApiResponse;
