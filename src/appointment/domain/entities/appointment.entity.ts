export type CountryCode = 'PE' | 'CL';

export class Appointment {
  constructor(
    public id: string,
    public insuredId: string,
    public scheduleId: number,
    public countryISO: CountryCode,
    public status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' = 'PENDING',
    public createdAt: string = new Date().toISOString(),
  ) {}
}