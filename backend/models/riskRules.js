// Risk rules in one place. Change these values to change when a course is flagged.
export const RISK_RULES = {
  minAttendance: 75, // attendance below this percentage is at risk
  riskGrades: ["D+", "D", "D-", "E", "F"], // these grades are at risk
};

// Returns { atRisk, reasons } for one course record.
export function evaluateRisk(record = {}) {
  const reasons = [];

  const attendance = Number.parseFloat(String(record.attendance ?? "").replace("%", ""));
  if (Number.isFinite(attendance) && attendance < RISK_RULES.minAttendance) {
    reasons.push(`Attendance ${attendance}% is below ${RISK_RULES.minAttendance}%`);
  }

  const grade = String(record.grade ?? "").trim().toUpperCase();
  if (RISK_RULES.riskGrades.includes(grade)) {
    reasons.push(`Grade ${grade} is at risk`);
  }

  return { atRisk: reasons.length > 0, reasons };
}
