export const handler = async (event) => {
  console.log("Event:", JSON.stringify(event, null, 2));
  
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
  };

  try {
    const { DynamoDBClient } = await import("@aws-sdk/client-dynamodb");
    const { DynamoDBDocumentClient, ScanCommand } = await import("@aws-sdk/lib-dynamodb");
    
    const client = new DynamoDBClient({ region: process.env.REGION });
    const dynamo = DynamoDBDocumentClient.from(client);

    const result = await dynamo.send(
      new ScanCommand({ TableName: process.env.TABLE_NAME })
    );

    const items = result.Items || [];
    items.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ images: items }),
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