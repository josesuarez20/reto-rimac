export class AppointmentCl {
  constructor(
    public id: number,
    public insuredId: string,
    public scheduleId: number,
    public countryISO: 'CL',
    public status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' = 'PENDING',
    public createdAt: string = new Date().toISOString(),
  ) {}
}