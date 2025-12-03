declare namespace NodeJS {
  interface ProcessEnv {
    // MongoDB
    MONGODB_URI: string;
    DATABASE_NAME: string;

    // Backblaze B2
    BACKBLAZE_ACCOUNT_ID: string;
    BACKBLAZE_APPLICATION_KEY: string;
    BACKBLAZE_BUCKET_ID: string;
    BACKBLAZE_BUCKET_NAME: string;
    BACKBLAZE_ENDPOINT: string;

    // Email
    SMTP_HOST: string;
    SMTP_PORT: string;
    SMTP_SECURE: string;
    SMTP_USER: string;
    SMTP_PASSWORD: string;
    SMTP_FROM_EMAIL: string;
    SMTP_FROM_NAME: string;
    ADMIN_EMAIL: string;

    // Authentication
    NEXTAUTH_URL: string;
    NEXTAUTH_SECRET: string;

    // Admin Seed
    ADMIN_SEED_EMAIL: string;
    ADMIN_SEED_PASSWORD: string;
    ADMIN_SEED_NAME: string;
    ADMIN_SEED_FACULTY_ID: string;

    // Application
    NODE_ENV: 'development' | 'production' | 'test';
    PORT: string;
    NEXT_PUBLIC_APP_URL: string;

    // Institution
    INSTITUTION_NAME: string;
    INSTITUTION_LOGO_URL: string;
    INSTITUTION_ADDRESS: string;
    INSTITUTION_CONTACT: string;
    INSTITUTION_EMAIL: string;
  }
}