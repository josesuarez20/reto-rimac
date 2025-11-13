import { AppointmentPe } from "src/appointment-pe/domain/entities/appointment-pe.entity";
import { AppointmentPeRepository } from "src/appointment-pe/domain/repositories/appointment-pe.repository";
import { getRdsPool } from "src/shared/infrastructure/persistence/mysql-rds.connection";

export class MysqlAppontmentPeRepsitory extends AppointmentPeRepository {
  async save(appointmentPe: AppointmentPe): Promise<void> {
    const pool = getRdsPool();
    await pool.query(
      `INSERT INTO appointments_pe 
        (id, insuredId, scheduleId, countryISO, status, createdAt) 
        VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        appointmentPe.id,
        appointmentPe.insuredId,
        appointmentPe.scheduleId,
        appointmentPe.countryISO,
        appointmentPe.status,
      ],
    );
  }
}