import pg from 'pg';
import mysql from 'mysql2/promise';
let pool,mysqlPool;
export function getStore(){
 const url=process.env.POSTGRES_URL||process.env.DATABASE_URL;
 if(!url)return null;
 pool||=new pg.Pool({connectionString:url,max:4,connectionTimeoutMillis:5000});
 if(process.env.MYSQL_URL)mysqlPool||=mysql.createPool(process.env.MYSQL_URL);
 return {name:mysqlPool?'PostgreSQL and MySQL':'PostgreSQL',
 async available(d,t){return (await pool.query('SELECT table_id FROM bookings WHERE visit_date=$1 AND slot=$2',[d,t])).rows.map(x=>x.table_id)},
 async book(x){return (await pool.query('INSERT INTO bookings(id,table_id,visit_date,slot,guests,details,created_at) VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(table_id,visit_date,slot) DO NOTHING',[x.id,x.table,x.date,x.time,x.guests,x.details,x.created])).rowCount===1},
 async order(x){await pool.query('INSERT INTO orders(id,total,details,created_at) VALUES($1,$2,$3,$4)',[x.id,x.total,x.details,x.created])},
 async request(x){if(mysqlPool)await mysqlPool.execute('INSERT INTO requests(id,kind,details,created_at) VALUES(?,?,?,?)',[x.id,x.kind,x.details,x.created]);else await pool.query('INSERT INTO requests(id,kind,details,created_at) VALUES($1,$2,$3,$4)',[x.id,x.kind,x.details,x.created])},
 async rate(key){return (await pool.query('INSERT INTO rate_limits(key,count) VALUES($1,1) ON CONFLICT(key) DO UPDATE SET count=rate_limits.count+1 RETURNING count',[key])).rows[0].count<=25}
 };
}
