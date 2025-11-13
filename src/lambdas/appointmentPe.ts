import { SQSEvent } from "aws-lambda";
import { ProccessAppointmentPeUseCase } from "src/appointment-pe/application/use-cases/process-appointment-pe.usecase";
import { MysqlAppontmentPeRepsitory } from "src/appointment-pe/infrastructure/persistence/mysql-appointment-pe.repository";
import { EventBridgeService } from "src/shared/infrastructure/events/eventbridge.service";

const repo = new MysqlAppontmentPeRepsitory();
const eventBridge = new EventBridgeService();
const useCase = new ProccessAppointmentPeUseCase(repo, eventBridge);

export const handler = async (event: SQSEvent) => {
    for (const record of event.Records) {
        const body = JSON.parse(record.body);
        await useCase.execute(body.appointmentPeId, body.insuredId, body.scheduleId);
    }
}