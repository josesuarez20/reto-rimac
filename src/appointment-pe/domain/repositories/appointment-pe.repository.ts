import { AppointmentPe } from "../entities/appointment-pe.entity";

export abstract class AppointmentPeRepository {
  abstract save(appointmentPe: AppointmentPe): Promise<void>;
}