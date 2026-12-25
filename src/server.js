import app from './app.js';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
dotenv.config();

const port = process.env.PORT || 5000;
const startServer = async()=>{
    try{
        await connectDB();
    app.listen(port, () => {
  console.log(`DevTrace running on the port ${port}`)
    })
}
    catch(error){
        console.error("Database connection failed: ",error);
        process.exit(1);
    }
}
startServer();

