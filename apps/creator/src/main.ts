import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { json } from 'express';
import { extname, join } from 'path';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { GlobalExceptionFilter } from '@azeebo/error-handling';
import { configureCors } from '@azeebo/security';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableVersioning({ type: VersioningType.URI, prefix: 'v', defaultVersion: '1' });
  const logger = new Logger('Creator');

  app.useGlobalFilters(new GlobalExceptionFilter());
  app.use(cookieParser());

  // The SPA calls "/api/v1/..." (the gateway's public shape). When this
  // process serves the built SPA directly (:4014), strip the "/api" prefix
  // so those requests reach this app's versioned routes (/v1/...).
  const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3000';
  app.use(json({ limit: '10mb' }));
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.url === '/api' || req.url.startsWith('/api/')) {
      req.url = req.url.slice('/api'.length) || '/';
    }
    // auth-service owns the token lifecycle; proxy /v1/auth/* so the
    // directly-served SPA can authenticate without the gateway.
    if (/^\/v1\/auth(\/|$)/.test(req.url)) {
      const upstreamHeaders: Record<string, string> = {
        'content-type': (req.headers['content-type'] as string) || 'application/json',
        cookie: (req.headers.cookie as string) || '',
      };
      if (req.headers.authorization)
        upstreamHeaders.authorization = req.headers.authorization as string;
      void fetch(`${AUTH_SERVICE_URL}${req.url}`, {
        method: req.method,
        headers: upstreamHeaders,
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body ?? {}),
      })
        .then(async (upstream) => {
          upstream.headers.forEach((value, key) => {
            if (key.toLowerCase() === 'set-cookie') return;
            res.setHeader(key, value);
          });
          for (const c of (upstream.headers.getSetCookie?.() ?? []))
            res.append('set-cookie', c);
          res.status(upstream.status);
          res.send(await upstream.text());
        })
        .catch((e: Error) => {
          res.status(502).json({
            success: false,
            message: `auth-service unreachable at ${AUTH_SERVICE_URL} — is it running?`,
            error: e.message,
          });
        });
      return;
    }
    // SPA deep links: browsers send Accept: text/html for document loads —
    // serve the SPA shell so /overview, /upload, /earnings, ... render HTML
    // instead of a JSON 404.
    if (
      req.method === 'GET' &&
      !req.url.startsWith('/v1/') &&
      !extname(req.url.split('?')[0]) &&
      (req.headers.accept || '').includes('text/html')
    ) {
      res.sendFile(join(__dirname, '..', 'client', 'dist', 'index.html'));
      return;
    }
    next();
  });

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          scriptSrc: ["'self'"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
      },
    })
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  if (!process.env.CREATOR_ALLOWED_ORIGINS) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('CREATOR_ALLOWED_ORIGINS environment variable must be set in production');
    }
    Logger.warn('CREATOR_ALLOWED_ORIGINS not set, using default localhost origin');
  }
  const allowedOrigins = process.env.CREATOR_ALLOWED_ORIGINS?.split(',') || [
    'http://localhost:4014',
    'http://localhost:5174',
  ];

  configureCors(app, {
    allowedOrigins,
  });

  // Swagger/OpenAPI setup
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Azeebo+ Creator Dashboard')
      .setDescription('API for creator content management, analytics, and monetization')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('Creator', 'Creator content management')
      .addTag('Auth', 'Creator authentication')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
    logger.log('Swagger docs available at /api/docs');
  }

  app.enableShutdownHooks();

  const port = process.env.PORT || 4014;
  await app.listen(port);
  logger.log(`Creator Dashboard is running on port ${port}`);
}

bootstrap();
