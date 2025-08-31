const { initDatabase, getDatabase } = require('./src/database/database');

initDatabase().then(() => {
  const db = getDatabase();
  const query = `SELECT name, is_active, priority FROM sites ORDER BY 
    is_active DESC,
    CASE priority 
      WHEN 'high' THEN 1
      WHEN 'medium' THEN 2
      WHEN 'low' THEN 3
      ELSE 2
    END`;
    
  db.all(query, (err, rows) => {
    if (err) {
      console.error('Error:', err);
    } else {
      console.log('Site sorting order:');
      rows.forEach((row, i) => {
        console.log(`${i+1}. ${row.name} - ${row.is_active ? 'Active' : 'Inactive'} - ${row.priority || 'medium'} priority`);
      });
    }
    process.exit(0);
  });
});
