import { createPool, Pool } from "mysql2/promise";

let pool: Pool

export function getRdsPool(): Pool {
    if (!pool) {
        pool = createPool({
            host: process.env.RDS_HOST,
            user: process.env.RDS_USER,
            password: process.env.RDS_PASSWORD,
            database: process.env.RDS_DATABASE,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
        });
    }
    return pool;
}