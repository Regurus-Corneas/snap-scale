import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { RekognitionClient, DetectLabelsCommand } from "@aws-sdk/client-rekognition";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import sharp from "sharp";

const s3 = new S3Client({ region: process.env.REGION });
const rekognition = new RekognitionClient({ region: process.env.REGION });
const dynamo = DynamoDBDocumentClient.from(
  new DynamoDBClient({ region: process.env.REGION })
);

export const handler = async (event) => {
  try {
    const record = event.Records[0];
    if (!record) {
      console.error("No record in event:", JSON.stringify(event));
      return { statusCode: 400, body: "No record found" };
    }
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));

    console.log("Processing:", key);

    // Get image from S3
    const s3Object = await s3.send(
      new GetObjectCommand({ Bucket: bucket, Key: key })
    );

    const imageBuffer = Buffer.concat(
      await s3Object.Body.toArray()
    );

    // Get image metadata
    const metadata = await sharp(imageBuffer).metadata();
    const fileSize = record.s3.object.size;

    // Detect labels with Rekognition
    const rekognitionResult = await rekognition.send(
      new DetectLabelsCommand({
        Image: { Bytes: imageBuffer },
        MaxLabels: 10,
        MinConfidence: 70,
      })
    );

    const tags = rekognitionResult.Labels.map((label) => label.Name);

    // Generate thumbnail with Sharp
    const thumbnailBuffer = await sharp(imageBuffer)
      .resize({ width: 400, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();

    // Extract imageId from key: originals/UUID.ext
    const filename = key.split("/").pop();
    const imageId = filename.split(".")[0];
    const extension = filename.split(".").pop();
    const thumbnailKey = `thumbnails/${imageId}.jpg`;

    // Upload thumbnail to S3
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: thumbnailKey,
        Body: thumbnailBuffer,
        ContentType: "image/jpeg",
      })
    );

    // Save metadata to DynamoDB
    await dynamo.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: {
          imageId,
          filename, // Changed from 'name' to 'filename' to match frontend
          filesize: `${(fileSize / 1024 / 1024).toFixed(1)} MB`, // Format as MB string
          uploadedAt: new Date().toISOString(),
          tags,
          thumbnailKey,
          status: "done",
          width: metadata.width || 0,
          height: metadata.height || 0,
        },
      })
    );

    console.log("Done:", imageId, tags);
    return { statusCode: 200 };
  } catch (error) {
    console.error("processImage error:", error);
    throw error;
  }
};