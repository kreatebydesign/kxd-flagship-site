export function staffPayrollErrorResponse(error: unknown): {
  status: number;
  message: string;
  code: string;
} {
  if (!(error instanceof Error)) {
    return { status: 500, message: "Payroll review request failed.", code: "PAYROLL_UNKNOWN" };
  }
  switch (error.message) {
    case "Staff permission denied: missing admin.payroll.review.":
      return { status: 403, message: "Payroll review is not permitted.", code: "PAYROLL_FORBIDDEN" };
    case "PAY_PERIOD_NOT_FOUND":
      return { status: 404, message: "Pay period not found.", code: "PAY_PERIOD_NOT_FOUND" };
    case "PAY_PERIOD_REVIEW_NOT_FOUND":
      return { status: 503, message: "Pay period review storage is not ready.", code: "PAY_PERIOD_REVIEW_NOT_FOUND" };
    case "Staff payroll bootstrap requires Postgres.":
    case "Staff pay period calendar requires Postgres.":
      return {
        status: 503,
        message: "Payroll review requires database access.",
        code: "STAFF_PAYROLL_BOOTSTRAP_FAILED",
      };
    case "PAY_PERIOD_REVIEW_REQUIRED_FIRST":
      return { status: 409, message: "Acknowledge period review before marking payable.", code: "PAY_PERIOD_REVIEW_REQUIRED_FIRST" };
    case "PAY_PERIOD_ALREADY_PAYABLE":
      return { status: 409, message: "Pay period is already marked payable.", code: "PAY_PERIOD_ALREADY_PAYABLE" };
    case "PAY_PERIOD_REVIEW_REQUIRES_POSTGRES":
      return { status: 503, message: "Payroll review requires database access.", code: "PAY_PERIOD_REVIEW_REQUIRES_POSTGRES" };
    case "PAY_PERIOD_UNRESOLVED_EXCEPTIONS":
      return {
        status: 409,
        message: "Resolve blocking exceptions before marking this period payable.",
        code: "PAY_PERIOD_UNRESOLVED_EXCEPTIONS",
      };
    case "PAY_PERIOD_REVIEW_STALE":
      return {
        status: 409,
        message: "Review is out of date after ledger changes — acknowledge review again.",
        code: "PAY_PERIOD_REVIEW_STALE",
      };
    default:
      if (error.message.startsWith("Staff permission denied:")) {
        return { status: 403, message: "Payroll review is not permitted.", code: "PAYROLL_FORBIDDEN" };
      }
      if (error.message.startsWith("STAFF_PAYROLL_BOOTSTRAP_FAILED:")) {
        return {
          status: 503,
          message: "Payroll data could not be prepared. Check database migrations and try again.",
          code: "STAFF_PAYROLL_BOOTSTRAP_FAILED",
        };
      }
      return { status: 500, message: "Payroll review request failed.", code: "PAYROLL_INTERNAL" };
  }
}
