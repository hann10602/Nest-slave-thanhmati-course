import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const globalPrefix = process.env.GLOBAL_PREFIX || "";
  app.setGlobalPrefix(globalPrefix);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle("Einvoice-bff API")
    .setDescription("The Einvoice-bff API description")
    .setVersion("1.0.0")
    .addBearerAuth({
      description: "Default JWT Authorization",
      type: "http",
      in: "header",
      scheme: "bearer",
      bearerFormat: "JWT",
      name: "Authorization",
    })
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup(`${globalPrefix}/docs`, app, documentFactory);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(
    `Application is running on: http://localhost:${port}/${globalPrefix}`,
  );
  console.log(`Swagger docs at: http://localhost:${port}/${globalPrefix}/docs`);
}
bootstrap();
