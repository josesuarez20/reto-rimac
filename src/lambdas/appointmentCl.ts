import { SQSEvent } from "aws-lambda";
import { ProccessAppointmentClUseCase } from "src/appointment-cl/application/use-cases/process-appointment-cl.usecase";
import { MysqlAppointmentClRepository } from "src/appointment-cl/infrastructure/persistence/mysql-appointment-cl.repository";
import { EventBridgeService } from "src/shared/infrastructure/events/eventbridge.service";

const repo = new MysqlAppointmentClRepository();
const eventBridge = new EventBridgeService();
const useCase = new ProccessAppointmentClUseCase(repo, eventBridge);

export const handler = async (event: SQSEvent) => {
    for (const record of event.Records) {
        const body = JSON.parse(record.body);
        await useCase.execute(body.appointmentClId, body.insuredId, body.scheduleId);
    }
}