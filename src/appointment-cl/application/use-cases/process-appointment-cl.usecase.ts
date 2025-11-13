import { AppointmentCl } from "src/appointment-cl/domain/entities/appointment-cl.entity";
import { AppointmentClRepository } from "src/appointment-cl/domain/repositories/appointment-cl.repository";
import { EventBridgeService } from "src/shared/infrastructure/events/eventbridge.service";

export class ProccessAppointmentClUseCase {
    constructor(
        private readonly appointmentClRepository: AppointmentClRepository,
        private readonly eventBridge: EventBridgeService
    ) {}

    async execute(appointmentClId: number, insuredId: string, scheduleId: number): Promise<void> {
        const appointmentCl = new AppointmentCl(
            appointmentClId,
            insuredId,
            scheduleId,
            'CL',
            'COMPLETED'
        );

        await this.appointmentClRepository.save(appointmentCl);

        await this.eventBridge.sendAppointmentProcessedEvent(appointmentCl);
    }
}