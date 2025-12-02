import { DbType } from './types';

export const DEFAULT_PORT_MAP: Record<DbType, string> = {
  [DbType.MySQL]: '3306',
  [DbType.PostgreSQL]: '5432',
  [DbType.MSSQL]: '1433',
  [DbType.SQLite]: '',
};

export const MOCK_USERS_DATA = [
  { id: 1, username: 'admin_usr', email: 'admin@corp.com', created_at: '2023-01-01 10:00:00', active: true },
  { id: 2, username: 'jdoe', email: 'john.doe@example.com', created_at: '2023-02-15 14:30:00', active: true },
  { id: 3, username: 'asmith', email: 'alice.smith@example.com', created_at: '2023-03-20 09:15:00', active: false },
  { id: 4, username: 'bob_builder', email: 'bob@construction.co', created_at: '2023-04-05 11:20:00', active: true },
  { id: 5, username: 'charlie_d', email: 'charlie@data.io', created_at: '2023-05-12 16:45:00', active: true },
];

export const MOCK_PRODUCTS_DATA = [
  { id: 101, sku: 'WIDGET-A', name: 'Super Widget', price: 19.99, stock: 150 },
  { id: 102, sku: 'GADGET-B', name: 'Mega Gadget', price: 49.50, stock: 45 },
  { id: 103, sku: 'TOOL-X', name: 'Power Tool X', price: 129.00, stock: 12 },
  { id: 104, sku: 'ACC-1', name: 'Accessory Pack', price: 9.99, stock: 500 },
];
