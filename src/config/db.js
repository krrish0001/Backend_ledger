const mongoose=require("mongoose")
require("dotenv").config()


async  function ConnectToDB (){
    await mongoose.connect(process.env.MONGODB_URI,{}).then(()=>{

        console.log("Database connnected Succesfully!!!")
    }).catch((err)=>{
        console.log(err)
    })
}

module.exports={ ConnectToDB }
