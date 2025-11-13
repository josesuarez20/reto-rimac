import { Injectable } from "@nestjs/common";
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { Appointment } from "src/appointment/domain/entities/appointment.entity";

@Injectable()
export class SnsAppointmentPublisher {
    private client = new SNSClient({ region: process.env.AWS_REGION || 'us-east-1' });

    private topicPe = process.env.TOPIC_PE!;
    private topicCl = process.env.TOPIC_CL!;

    async publishByCountry(appointment: Appointment): Promise<void> {
        const topicArn = appointment.countryISO === 'PE' ? this.topicPe : this.topicCl;

        await this.client.send(
            new PublishCommand({
                TopicArn: topicArn,
                Message: JSON.stringify(appointment),
            })
        );
    }
}
