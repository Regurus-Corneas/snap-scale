/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "snap-scale",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "aws",
      providers: {
        aws: {
          region: "us-east-1",
        },
      },
    };
  },
  async run() {
    // 1. S3 Bucket
    const bucket = new sst.aws.Bucket("SnapScaleImages", {
      cors: {
        allowHeaders: ["*"],
        allowMethods: ["GET", "PUT"],
        allowOrigins: ["*"],
        maxAge: "3000 seconds",
      },
      public: true,
    });

    // 2. DynamoDB Table
    const table = new sst.aws.Dynamo("SnapScaleTable", {
      fields: {
        imageId: "string",
      },
      primaryIndex: { hashKey: "imageId" },
    });

    // 3. getPresignedUrl Lambda + API route
    const getPresignedUrl = new sst.aws.Function("GetPresignedUrl", {
      handler: "functions/getPresignedUrl.handler",
      environment: {
        BUCKET_NAME: bucket.name,
        TABLE_NAME: table.name,
        REGION: "us-east-1",
      },
      permissions: [
        {
          actions: ["s3:PutObject"],
          resources: [bucket.arn, $interpolate`${bucket.arn}/*`],
        },
      ],
    });

    // 4. getImages Lambda + API route
    const getImages = new sst.aws.Function("GetImages", {
      handler: "functions/getImages.handler",
      environment: {
        BUCKET_NAME: bucket.name,
        TABLE_NAME: table.name,
        REGION: "us-east-1",
      },
      permissions: [
        {
          actions: ["dynamodb:Scan"],
          resources: [table.arn],
        },
      ],
    });

    // 5. processImage Lambda with S3 trigger
    const processImage = new sst.aws.Function("ProcessImage", {
      handler: "functions/processImage.handler",
      timeout: "60 seconds",
      memory: "512 MB",
      nodejs: {
        install: ["sharp"],
      },
      environment: {
        BUCKET_NAME: bucket.name,
        TABLE_NAME: table.name,
        REGION: "us-east-1",
      },
      permissions: [
        {
          actions: ["s3:GetObject", "s3:PutObject"],
          resources: [bucket.arn, $interpolate`${bucket.arn}/*`],
        },
        {
          actions: ["rekognition:DetectLabels"],
          resources: ["*"],
        },
        {
          actions: ["dynamodb:PutItem"],
          resources: [table.arn],
        },
      ],
    });

    // 6. S3 event trigger for processImage
    bucket.subscribe(
      {
        handler: "functions/processImage.handler",
        nodejs: {
          install: ["sharp"],
        },
        environment: {
          BUCKET_NAME: bucket.name,
          TABLE_NAME: table.name,
          REGION: "us-east-1",
        },
        permissions: [
          {
            actions: ["s3:GetObject", "s3:PutObject"],
            resources: [bucket.arn, $interpolate`${bucket.arn}/*`],
          },
          {
            actions: ["rekognition:DetectLabels"],
            resources: ["*"],
          },
          {
            actions: ["dynamodb:PutItem"],
            resources: [table.arn],
          },
        ],
      },
      {
        filterPrefix: "originals/",
      }
    );

    // 7. API Gateway
    const api = new sst.aws.ApiGatewayV2("SnapScaleApi", {
      cors: {
        allowHeaders: ["*"],
        allowMethods: ["GET", "POST", "OPTIONS"],
        allowOrigins: ["*"],
      },
    });

    api.route("POST /upload", getPresignedUrl.arn);
    api.route("GET /images", getImages.arn);

    // 8. Outputs
    return {
      apiUrl: api.url,
      bucketName: bucket.name,
      tableName: table.name,
    };
  },
});
