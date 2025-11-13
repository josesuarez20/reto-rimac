export class AppointmentPe {
  constructor(
    public id: number,
    public insuredId: string,
    public scheduleId: number,
    public countryISO: 'PE',
    public status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' = 'PENDING',
    public createdAt: string = new Date().toISOString(),
  ) {}
}