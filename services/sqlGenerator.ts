import { Table, ExportConfig, ExportFormat } from '../types';

const generateSql = (table: Table, config: ExportConfig): string => {
  let output = '';

  output += `-- Table structure for table \`${table.name}\`\n`;
  
  if (config.includeDrop) {
    output += `DROP TABLE IF EXISTS \`${table.name}\`;\n`;
  }

  if (config.includeCreate) {
    output += `CREATE TABLE \`${table.name}\` (\n`;
    const colDefs = table.columns.map(col => {
      let def = `  \`${col.name}\` ${col.type}`;
      if (col.isNullable === false) def += ' NOT NULL';
      if (col.default) def += ` DEFAULT ${col.default}`;
      return def;
    });
    
    // Add primary keys
    const pks = table.columns.filter(c => c.isPrimaryKey).map(c => c.name);
    if (pks.length > 0) {
      colDefs.push(`  PRIMARY KEY (\`${pks.join('`, `')}\`)`);
    }
    
    output += colDefs.join(',\n');
    output += `\n);\n\n`;
  }

  if (config.includeInsert && table.data && table.data.length > 0) {
    output += `-- Dumping data for table \`${table.name}\`\n`;
    output += `INSERT INTO \`${table.name}\` (${table.columns.map(c => `\`${c.name}\``).join(', ')}) VALUES\n`;
    
    const rows = table.data.map(row => {
      const values = table.columns.map(col => {
        const val = row[col.name];
        if (val === null || val === undefined) return 'NULL';
        if (typeof val === 'number') return val;
        if (typeof val === 'boolean') return val ? 1 : 0;
        // Escape single quotes for SQL
        return `'${String(val).replace(/'/g, "''")}'`;
      });
      return `(${values.join(', ')})`;
    });
    
    output += rows.join(',\n') + ';\n\n';
  }

  return output;
};

const generateJson = (table: Table): string => {
  return JSON.stringify({
    tableName: table.name,
    columns: table.columns,
    records: table.data
  }, null, 2);
};

const generateCsv = (table: Table): string => {
  if (!table.data || table.data.length === 0) return '';
  
  const headers = table.columns.map(c => c.name).join(',');
  const rows = table.data.map(row => {
    return table.columns.map(col => {
      const val = row[col.name];
      if (val === null || val === undefined) return '';
      const strVal = String(val);
      // Simple CSV escaping
      if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
        return `"${strVal.replace(/"/g, '""')}"`;
      }
      return strVal;
    }).join(',');
  });
  
  return headers + '\n' + rows.join('\n');
};

export const generateDump = (tables: Table[], config: ExportConfig): string => {
  let finalOutput = '';

  if (config.format === ExportFormat.SQL) {
    finalOutput += `-- SQL Zenith Dump\n`;
    finalOutput += `-- Generated: ${new Date().toISOString()}\n`;
    finalOutput += `-- ------------------------------------------------------\n\n`;
  }

  tables.forEach(table => {
    if (config.format === ExportFormat.SQL) {
      finalOutput += generateSql(table, config);
    } else if (config.format === ExportFormat.JSON) {
      finalOutput += generateJson(table) + '\n\n';
    } else if (config.format === ExportFormat.CSV) {
      finalOutput += `--- ${table.name}.csv ---\n`;
      finalOutput += generateCsv(table) + '\n\n';
    }
  });

  return finalOutput;
};