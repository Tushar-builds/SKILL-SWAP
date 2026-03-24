require('dotenv').config(); 
const connectDB = require('./src/config/db');

connectDB();
const app = require('./src/app');

const PORT =3000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});