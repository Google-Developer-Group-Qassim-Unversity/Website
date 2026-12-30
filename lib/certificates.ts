import type { ApiMyEventItem } from "./api/types"

/** The certificate is for whoever attended every day, the same rule Backend checks before it makes one. */
export const attendedEveryDay = ({ attendance_dates }: Pick<ApiMyEventItem, "attendance_dates">) =>
  attendance_dates.length > 0 && attendance_dates.every((date) => date.attended)
