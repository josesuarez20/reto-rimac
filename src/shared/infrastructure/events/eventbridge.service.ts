import { EventBridgeClient, PutEventsCommand } from "@aws-sdk/client-eventbridge";

export class EventBridgeService {
    private client = new EventBridgeClient({ 
        region: process.env.AWS_REGION || 'us-east-1' 
    });

    async sendAppointmentProcessedEvent(event: {
        id: number;
        insuredId: string;
        scheduleId: number;
        countryISO: string;
        status: string;
    }): Promise<void> {
        await this.client.send(
            new PutEventsCommand({
                Entries: [
                    {
                        Source: `appointment.${event.countryISO.toLowerCase()}`,
                        DetailType: 'AppointmentProcessed',
                        Detail: JSON.stringify(event),
                        EventBusName: process.env.EVENT_BUS_NAME! || 'default',
                    },
                ],
            })
        );
    }
}