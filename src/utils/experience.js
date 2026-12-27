const START = { year: 2024, month: 4 };

export function getExperience(now = new Date()) {
  const months =
    (now.getFullYear() - START.year) * 12 + (now.getMonth() + 1 - START.month);
  const years = Math.floor((months * 10) / 12) / 10;
  return { months, label: `${years}+` };
}
