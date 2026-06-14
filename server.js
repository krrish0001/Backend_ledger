const app=require("./src/app")
const { ConnectToDB }=require("./src/config/db")

ConnectToDB()

app.listen(3000,()=>{
    console.log("Server is running at PORT 3000")
})


