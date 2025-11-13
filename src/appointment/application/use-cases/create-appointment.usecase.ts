import { Inject, Injectable } from "@nestjs/common";
import { Appointment } from "src/appointment/domain/entities/appointment.entity";
import { AppointmentRepository } from "src/appointment/domain/repositories/appointment.repository";
import { SnsAppointmentPublisher } from "src/appointment/infrastructure/messaging/sns-appointment.publisher";
import { CreateAppointmentDto } from "../dto/create-appointment.dto";

@Injectable()
export class CreateAppointmentUseCase {
    constructor(
        @Inject('AppointmentRepository')
        private readonly appointmentRepository: AppointmentRepository,
        private readonly appointmentPublisher: SnsAppointmentPublisher,
    ) {}

    async execute(appointment: CreateAppointmentDto): Promise<Appointment> {
        const id = `${appointment.insuredId}-${Date.now()}`;
        const newAppointment = new Appointment(
            id,
            appointment.insuredId,
            appointment.scheduleId,
            appointment.countryISO,
            'PENDING' 
        );

        await this.appointmentRepository.save(newAppointment);
        await this.appointmentPublisher.publishByCountry(newAppointment);

        return newAppointment;
    }

}