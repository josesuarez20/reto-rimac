import { AppointmentPe } from "src/appointment-pe/domain/entities/appointment-pe.entity";
import { AppointmentPeRepository } from "src/appointment-pe/domain/repositories/appointment-pe.repository";
import { EventBridgeService } from "src/shared/infrastructure/events/eventbridge.service";

export class ProccessAppointmentPeUseCase {
    constructor(
        private readonly appointmentPeRepository: AppointmentPeRepository,
        private readonly eventBridge: EventBridgeService
    ) {}

    async execute(appointmentPeId: number, insuredId: string, scheduleId: number): Promise<void> {
        const appointmentPe = new AppointmentPe(
            appointmentPeId,
            insuredId,
            scheduleId,
            'PE',
            'COMPLETED'
        );

        await this.appointmentPeRepository.save(appointmentPe);

        await this.eventBridge.sendAppointmentProcessedEvent(appointmentPe);
    }
}