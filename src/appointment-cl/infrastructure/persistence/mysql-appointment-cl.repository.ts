import { AppointmentCl } from "src/appointment-cl/domain/entities/appointment-cl.entity";
import { AppointmentClRepository } from "src/appointment-cl/domain/repositories/appointment-cl.repository";
import { getRdsPool } from "src/shared/infrastructure/persistence/mysql-rds.connection";


export class MysqlAppointmentClRepository extends AppointmentClRepository {
  async save(appointmentCl: AppointmentCl): Promise<void> {
    const pool = getRdsPool();
    await pool.query(
      `INSERT INTO appointments_cl 
        (id, insuredId, scheduleId, countryISO, status, createdAt) 
        VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        appointmentCl.id,
        appointmentCl.insuredId,
        appointmentCl.scheduleId,
        appointmentCl.countryISO,
        appointmentCl.status,
      ],
    );
  }
}