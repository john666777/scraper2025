export enum DbType {
  MySQL = 'MySQL',
  PostgreSQL = 'PostgreSQL',
  SQLite = 'SQLite',
  MSSQL = 'SQL Server'
}

export interface ConnectionConfig {
  host: string;
  port: string;
  database: string;
  username: string;
  password: string;
  type: DbType;
  ssl: boolean;
}

export interface Column {
  name: string;
  type: string;
  isPrimaryKey?: boolean;
  isNullable?: boolean;
  default?: string;
}

export interface Table {
  name: string;
  columns: Column[];
  rowCount: number;
  data: Record<string, any>[]; // Mock data for export
}

export interface Schema {
  tables: Table[];
}

export enum ExportFormat {
  SQL = 'SQL',
  JSON = 'JSON',
  CSV = 'CSV'
}

export interface ExportConfig {
  format: ExportFormat;
  includeCreate: boolean;
  includeInsert: boolean;
  includeDrop: boolean;
  compression: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
}