import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { SQSEvent } from "aws-lambda";

const native = new DynamoDBClient({
    region: process.env.AWS_REGION || 'us-east-1',
})
const ddb = DynamoDBDocumentClient.from(native);
const tableName = process.env.TABLE_APPOINTMENTS!; // FIX: Usar la variable de entorno correcta

export const handler = async (event: SQSEvent) => {
    for (const record of event.Records) {
        let detail; 

        try {
            const body = JSON.parse(record.body);
            body.Detail ? detail = JSON.parse(body.Detail) : detail = body;
        } catch (error) {
            console.error("Error parsing message body:", error);
            continue;
        }

        const { id, insuredId, status } = detail;
        try {
            await ddb.send(
                    new UpdateCommand({
                        TableName: tableName,
                        Key: { 
                            insuredId,
                            id,
                        },
                        UpdateExpression: 'SET #status = :status',
                        ExpressionAttributeNames: {
                            '#status': 'status',
                        },
                        ExpressionAttributeValues: {
                            ':status': status,
                        },
                    }));
            console.log(`Appointment ${id} updated to status ${status}`);
        } catch (error) {
            console.error(`Error updating appointment ${id}:`, error);
        }
    }
};
