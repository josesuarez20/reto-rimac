import { NestFactory } from "@nestjs/core";
import { ExpressAdapter } from "@nestjs/platform-express";
import { Handler } from "aws-lambda";
import { AppModule } from "src/app.module";
import express from "express";
import serverlessExpress from "@vendia/serverless-express";

let cacheHandler: Handler;

async function bootstrap(): Promise<Handler> {
    const expressApp = express();
    const nestApp = await NestFactory.create(AppModule, new ExpressAdapter(expressApp));
        
    await nestApp.init();
    return serverlessExpress({ app: expressApp });
}

export const handler: Handler = async (event, context, callback) => {
    if (!cacheHandler) {
        cacheHandler = await bootstrap();
    }
    return cacheHandler(event, context, callback);
};