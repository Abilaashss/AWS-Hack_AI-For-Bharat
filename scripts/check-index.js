const { DynamoDBClient, DescribeTableCommand } = require('@aws-sdk/client-dynamodb');

const client = new DynamoDBClient({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

async function run() {
    try {
        const data = await client.send(new DescribeTableCommand({ TableName: 'ai-content-platform-users' }));
        console.log("Table Status:", data.Table.TableStatus);
        data.Table.GlobalSecondaryIndexes?.forEach(idx => {
            console.log(`Index ${idx.IndexName} Status:`, idx.IndexStatus);
        });
    } catch (e) {
        console.error("Error:", e);
    }
}
run();
