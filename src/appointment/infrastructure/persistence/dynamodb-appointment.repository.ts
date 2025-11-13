import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { Injectable } from "@nestjs/common";
import { Appointment } from "src/appointment/domain/entities/appointment.entity";
import { AppointmentRepository } from "src/appointment/domain/repositories/appointment.repository";

const client = new DynamoDBClient({
    region: process.env.AWS_REGION || 'us-east-1',
});

const ddb = DynamoDBDocumentClient.from(client);

@Injectable()
export class DynamoDBAppointmentRepository implements AppointmentRepository {
    private tableName = process.env.TABLE_APPOINTMENTS!;

    async save(appointment: Appointment): Promise<void> {
        await ddb.send(
            new PutCommand({
            TableName: this.tableName,
            Item: appointment,
            })
        );
    }

    async findByInsured(insuredId: string): Promise<Appointment[]> {
        const result = await ddb.send(
            new QueryCommand({
                TableName: this.tableName,
                KeyConditionExpression: 'insuredId = :insuredId',
                ExpressionAttributeValues: {
                    ':insuredId': insuredId,
                },
            })
        );

        return (result.Items as Appointment[]) ?? [];
    }
}