import { AppointmentCl } from "src/appointment-cl/domain/entities/appointment-cl.entity";

export abstract class AppointmentClRepository {
  abstract save(appointmentCl: AppointmentCl): Promise<void>;
}