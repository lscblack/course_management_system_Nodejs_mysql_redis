import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
dotenv.config();
// Create a new Sequelize instance
const sequelize = new Sequelize(
  process.env._DB_NAME_,
  process.env._DB_USER_,
  process.env._DB_PASS_,
  {
    host: process.env._DB_HOST_,
    dialect: process.env._DB_DIALECT_,  
    port: Number(process.env._DB_PORT_),
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Test the connection
sequelize.authenticate()
  .then(() => {
    console.log('Connection established successfully.');
  })
  .catch(err => {
    console.error('Unable to connect to the database:', err);
  });

export default sequelize;