export interface LeaveRequest {
  id: number;
  leaveType: string;
  /** Date in the format the OrangeHRM UI uses (yyyy-dd-mm). */
  fromDate: string;
  toDate: string;
}
