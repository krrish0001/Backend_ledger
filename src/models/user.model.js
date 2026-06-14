const mongoose=require("mongoose")
const bcrypt=require("bcryptjs")

const UserSchema=new mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:[true,"User already exixt with this email"],
        match:[/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/],
        trim:true,
        lowercase:true
    },
    name:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true,
        min:[6,"password atleast a 6 character long "],
        select:false
    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    }
    
        
      
},{timestamps:true})


UserSchema.pre("save",async function(next){
    if(!this.isModified("password")){
        return 
    }

    const hash=bcrypt.hash(this.password,10)
    this.password=hash
    return 
})

UserSchema.methods.comparePassword=async function(password){
    return await bcrypt.compare(password,this.password)
}


const UserModel=mongoose.model("user",UserSchema)

module.exports=UserModel