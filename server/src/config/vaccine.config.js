// All thresholds and score weights live here so they are easy to change
export const CFG = {
  dueWindowDays: 7, defaultGraceDays: 30, infantMonths: 12, highScore: 60, mediumScore: 30,
  weights: { missed: 40, pending: 25, due: 10, infant: 20, mandatory: 15, multiOverdue: 10 },
};
