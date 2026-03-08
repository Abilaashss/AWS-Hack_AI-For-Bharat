/**
 * DynamoDB Table Schema Definitions
 * Defines the structure for all DynamoDB tables
 */

import { CreateTableCommand, CreateTableCommandInput } from '@aws-sdk/client-dynamodb';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { dynamoDBConfig } from '@/lib/config/aws';

const client = new DynamoDBClient({
  region: dynamoDBConfig.region,
  credentials: dynamoDBConfig.credentials,
});

/**
 * User Table Schema
 * Primary Key: id (String)
 * GSI: email-index (email)
 * GSI: username-index (username)
 */
export const userTableSchema: CreateTableCommandInput = {
  TableName: dynamoDBConfig.tables.users,
  KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
  AttributeDefinitions: [
    { AttributeName: 'id', AttributeType: 'S' },
    { AttributeName: 'email', AttributeType: 'S' },
    { AttributeName: 'username', AttributeType: 'S' },
  ],
  GlobalSecondaryIndexes: [
    {
      IndexName: 'email-index',
      KeySchema: [{ AttributeName: 'email', KeyType: 'HASH' }],
      Projection: { ProjectionType: 'ALL' },
      ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
    },
    {
      IndexName: 'username-index',
      KeySchema: [{ AttributeName: 'username', KeyType: 'HASH' }],
      Projection: { ProjectionType: 'ALL' },
      ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
    },
  ],
  BillingMode: 'PAY_PER_REQUEST',
};

/**
 * Content Table Schema
 * Primary Key: id (String)
 * GSI: userId-createdAt-index (userId, createdAt)
 */
export const contentTableSchema: CreateTableCommandInput = {
  TableName: dynamoDBConfig.tables.content,
  KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
  AttributeDefinitions: [
    { AttributeName: 'id', AttributeType: 'S' },
    { AttributeName: 'userId', AttributeType: 'S' },
    { AttributeName: 'createdAt', AttributeType: 'S' },
  ],
  GlobalSecondaryIndexes: [
    {
      IndexName: 'userId-createdAt-index',
      KeySchema: [
        { AttributeName: 'userId', KeyType: 'HASH' },
        { AttributeName: 'createdAt', KeyType: 'RANGE' },
      ],
      Projection: { ProjectionType: 'ALL' },
      ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
    },
  ],
  BillingMode: 'PAY_PER_REQUEST',
};

/**
 * Project Table Schema
 * Primary Key: id (String)
 * GSI: ownerId-createdAt-index (ownerId, createdAt)
 */
export const projectTableSchema: CreateTableCommandInput = {
  TableName: dynamoDBConfig.tables.projects,
  KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
  AttributeDefinitions: [
    { AttributeName: 'id', AttributeType: 'S' },
    { AttributeName: 'ownerId', AttributeType: 'S' },
    { AttributeName: 'createdAt', AttributeType: 'S' },
  ],
  GlobalSecondaryIndexes: [
    {
      IndexName: 'ownerId-createdAt-index',
      KeySchema: [
        { AttributeName: 'ownerId', KeyType: 'HASH' },
        { AttributeName: 'createdAt', KeyType: 'RANGE' },
      ],
      Projection: { ProjectionType: 'ALL' },
      ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
    },
  ],
  BillingMode: 'PAY_PER_REQUEST',
};

/**
 * Brand Guidelines Table Schema
 * Primary Key: id (String)
 * GSI: userId-createdAt-index (userId, createdAt)
 */
export const brandGuidelinesTableSchema: CreateTableCommandInput = {
  TableName: dynamoDBConfig.tables.brandGuidelines,
  KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
  AttributeDefinitions: [
    { AttributeName: 'id', AttributeType: 'S' },
    { AttributeName: 'userId', AttributeType: 'S' },
    { AttributeName: 'createdAt', AttributeType: 'S' },
  ],
  GlobalSecondaryIndexes: [
    {
      IndexName: 'userId-createdAt-index',
      KeySchema: [
        { AttributeName: 'userId', KeyType: 'HASH' },
        { AttributeName: 'createdAt', KeyType: 'RANGE' },
      ],
      Projection: { ProjectionType: 'ALL' },
      ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
    },
  ],
  BillingMode: 'PAY_PER_REQUEST',
};

/**
 * Workflow Execution Table Schema
 * Primary Key: id (String)
 * GSI: userId-startedAt-index (userId, startedAt)
 */
export const workflowExecutionTableSchema: CreateTableCommandInput = {
  TableName: dynamoDBConfig.tables.workflowExecutions,
  KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
  AttributeDefinitions: [
    { AttributeName: 'id', AttributeType: 'S' },
    { AttributeName: 'userId', AttributeType: 'S' },
    { AttributeName: 'startedAt', AttributeType: 'S' },
  ],
  GlobalSecondaryIndexes: [
    {
      IndexName: 'userId-startedAt-index',
      KeySchema: [
        { AttributeName: 'userId', KeyType: 'HASH' },
        { AttributeName: 'startedAt', KeyType: 'RANGE' },
      ],
      Projection: { ProjectionType: 'ALL' },
      ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
    },
  ],
  BillingMode: 'PAY_PER_REQUEST',
};

/**
 * Create all tables
 */
export async function createAllTables(): Promise<void> {
  const schemas = [
    userTableSchema,
    contentTableSchema,
    projectTableSchema,
    brandGuidelinesTableSchema,
    workflowExecutionTableSchema,
  ];

  for (const schema of schemas) {
    try {
      await client.send(new CreateTableCommand(schema));
      console.log(`✓ Created table: ${schema.TableName}`);
    } catch (error: any) {
      if (error.name === 'ResourceInUseException') {
        console.log(`✓ Table already exists: ${schema.TableName}`);
      } else {
        console.error(`✗ Error creating table ${schema.TableName}:`, error);
        throw error;
      }
    }
  }
}
