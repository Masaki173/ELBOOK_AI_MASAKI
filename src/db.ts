import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: "db",
  port: 3306,
  user: "elbook",
  password: "elbookpass",
  database: "elbook",
  waitForConnections: true,
  connectionLimit: 10,
});