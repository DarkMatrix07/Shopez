import app from './app.js';
import connectDatabase from './config/database.js';

const port = process.env.PORT || 5000;

async function startServer() {
  await connectDatabase();

  app.listen(port, () => {
    console.log(`ShopEZ API running on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start ShopEZ API');
  console.error(error);
  process.exit(1);
});
