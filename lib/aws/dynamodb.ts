/**
 * AWS DynamoDB Client
 * Handles database operations
 */

import {
  DynamoDBClient,
  CreateTableCommand,
  DescribeTableCommand,
} from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  UpdateCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand,
  PutCommandInput,
  GetCommandInput,
  UpdateCommandInput,
  DeleteCommandInput,
  QueryCommandInput,
  ScanCommandInput,
} from '@aws-sdk/lib-dynamodb';
import { dynamoDBConfig } from '@/lib/config/aws';

export class DynamoDBService {
  private client: DynamoDBClient;
  private docClient: DynamoDBDocumentClient;

  constructor() {
    this.client = new DynamoDBClient({
      region: dynamoDBConfig.region,
      credentials: dynamoDBConfig.credentials,
    });
    this.docClient = DynamoDBDocumentClient.from(this.client);
  }

  /**
   * Put item into table
   */
  async put(tableName: string, item: Record<string, any>): Promise<void> {
    const params: PutCommandInput = {
      TableName: tableName,
      Item: item,
    };

    try {
      await this.docClient.send(new PutCommand(params));
    } catch (error) {
      console.error('Error putting item:', error);
      throw new Error('Failed to put item into DynamoDB');
    }
  }

  /**
   * Get item from table
   */
  async get(tableName: string, key: Record<string, any>): Promise<Record<string, any> | null> {
    const params: GetCommandInput = {
      TableName: tableName,
      Key: key,
    };

    try {
      const result = await this.docClient.send(new GetCommand(params));
      return result.Item || null;
    } catch (error) {
      console.error('Error getting item:', error);
      throw new Error('Failed to get item from DynamoDB');
    }
  }

  /**
   * Update item in table
   */
  async update(
    tableName: string,
    key: Record<string, any>,
    updates: Record<string, any>
  ): Promise<Record<string, any>> {
    const updateExpression = Object.keys(updates)
      .map((k, i) => `#attr${i} = :val${i}`)
      .join(', ');

    const expressionAttributeNames = Object.keys(updates).reduce(
      (acc, k, i) => ({ ...acc, [`#attr${i}`]: k }),
      {}
    );

    const expressionAttributeValues = Object.values(updates).reduce(
      (acc, v, i) => ({ ...acc, [`:val${i}`]: v }),
      {}
    );

    const params: UpdateCommandInput = {
      TableName: tableName,
      Key: key,
      UpdateExpression: `SET ${updateExpression}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW',
    };

    try {
      const result = await this.docClient.send(new UpdateCommand(params));
      return result.Attributes || {};
    } catch (error) {
      console.error('Error updating item:', error);
      throw new Error('Failed to update item in DynamoDB');
    }
  }

  /**
   * Delete item from table
   */
  async delete(tableName: string, key: Record<string, any>): Promise<void> {
    const params: DeleteCommandInput = {
      TableName: tableName,
      Key: key,
    };

    try {
      await this.docClient.send(new DeleteCommand(params));
    } catch (error) {
      console.error('Error deleting item:', error);
      throw new Error('Failed to delete item from DynamoDB');
    }
  }

  /**
   * Query items from table
   */
  async query(
    tableName: string,
    keyConditionExpression: string,
    expressionAttributeValues: Record<string, any>,
    options?: {
      indexName?: string;
      limit?: number;
      scanIndexForward?: boolean;
    }
  ): Promise<Record<string, any>[]> {
    const params: QueryCommandInput = {
      TableName: tableName,
      KeyConditionExpression: keyConditionExpression,
      ExpressionAttributeValues: expressionAttributeValues,
      ...options,
    };

    try {
      const result = await this.docClient.send(new QueryCommand(params));
      return result.Items || [];
    } catch (error) {
      console.error('Error querying items:', error);
      throw new Error('Failed to query items from DynamoDB');
    }
  }

  /**
   * Scan table
   */
  async scan(
    tableName: string,
    options?: {
      filterExpression?: string;
      expressionAttributeValues?: Record<string, any>;
      limit?: number;
    }
  ): Promise<Record<string, any>[]> {
    const params: ScanCommandInput = {
      TableName: tableName,
      ...options,
    };

    try {
      const result = await this.docClient.send(new ScanCommand(params));
      return result.Items || [];
    } catch (error) {
      console.error('Error scanning table:', error);
      throw new Error('Failed to scan DynamoDB table');
    }
  }

  /**
   * Check if table exists
   */
  async tableExists(tableName: string): Promise<boolean> {
    try {
      await this.client.send(new DescribeTableCommand({ TableName: tableName }));
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Singleton instance
export const dynamoDBService = new DynamoDBService();
