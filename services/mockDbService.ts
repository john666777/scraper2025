import { Schema, Table, ConnectionConfig } from '../types';
import { MOCK_USERS_DATA, MOCK_PRODUCTS_DATA } from '../constants';

export const connectAndFetchSchema = async (config: ConnectionConfig): Promise<Schema> => {
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 1500));

  if (config.host === 'error') {
    throw new Error('Connection refused: Host unreachable');
  }
  
  if (config.username === 'deny') {
    throw new Error('Access denied for user ' + config.username);
  }

  // Return a rich mock schema
  const usersTable: Table = {
    name: 'users',
    rowCount: 5,
    columns: [
      { name: 'id', type: 'INT', isPrimaryKey: true },
      { name: 'username', type: 'VARCHAR(255)', isNullable: false },
      { name: 'email', type: 'VARCHAR(255)', isNullable: false },
      { name: 'created_at', type: 'DATETIME', default: 'CURRENT_TIMESTAMP' },
      { name: 'active', type: 'BOOLEAN', default: 'true' }
    ],
    data: MOCK_USERS_DATA
  };

  const productsTable: Table = {
    name: 'products',
    rowCount: 4,
    columns: [
      { name: 'id', type: 'INT', isPrimaryKey: true },
      { name: 'sku', type: 'VARCHAR(50)', isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isNullable: false },
      { name: 'price', type: 'DECIMAL(10,2)', isNullable: false },
      { name: 'stock', type: 'INT', default: '0' }
    ],
    data: MOCK_PRODUCTS_DATA
  };

  const logsTable: Table = {
    name: 'system_logs',
    rowCount: 0,
    columns: [
      { name: 'log_id', type: 'BIGINT', isPrimaryKey: true },
      { name: 'level', type: 'VARCHAR(20)' },
      { name: 'message', type: 'TEXT' },
      { name: 'timestamp', type: 'TIMESTAMP' }
    ],
    data: []
  };

  return {
    tables: [usersTable, productsTable, logsTable]
  };
};