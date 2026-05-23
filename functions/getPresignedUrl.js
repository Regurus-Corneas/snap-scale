export const handler = async (event) => {
  console.log("Event:", JSON.stringify(event, null, 2));
  
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  try {
    // API Gateway v2 uses event.body directly
    const body = typeof event.body === "string" 
      ? JSON.parse(event.body) 
      : event.body;
    
    const { filename, filetype } = body;

    if (!filename || !filetype) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ error: "filename and filetype required" }),
      };
    }

    const imageId = crypto.randomUUID();
    const extension = filename.split(".").pop();
    const key = `originals/${imageId}.${extension}`;

    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const { getSignedUrl } = await import("@aws-sdk/s3-request-presigner");
    
    const s3 = new S3Client({ region: process.env.REGION });
    const command = new PutObjectCommand({
      Bucket: process.env.BUCKET_NAME,
      Key: key,
      ContentType: filetype,
    });

    const presignedUrl = await getSignedUrl(s3, command, { expiresIn: 60 });

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ presignedUrl, imageId, key }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: error.message }),
    };
  }
};