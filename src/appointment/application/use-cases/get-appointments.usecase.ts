import { Inject, Injectable } from "@nestjs/common";
import { Appointment } from "src/appointment/domain/entities/appointment.entity";
import { AppointmentRepository } from "src/appointment/domain/repositories/appointment.repository";

@Injectable()
export class GetAppointmentsUseCase {

    constructor(
        @Inject('AppointmentRepository')
        private readonly appointmentRepository: AppointmentRepository,
    ) { }

    async execute(insuredId: string) : Promise<Appointment[]> {
        return this.appointmentRepository.findByInsured(insuredId);
    }
}