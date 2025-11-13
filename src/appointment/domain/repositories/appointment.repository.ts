import { Appointment } from "../entities/appointment.entity";

export abstract class AppointmentRepository {
  abstract save(appointment: Appointment): Promise<void>;
  abstract findByInsured(insuredId: string): Promise<Appointment[]>;
}