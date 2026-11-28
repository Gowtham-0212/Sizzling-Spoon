import mongoose from "mongoose";

const schema = new mongoose.Schema({
    title:{
        type:String,
        required:true,
        minlength:3
    },

    time:{
        type:Number,
        required:true
    },

    ingredients:{
        type:[String],
        required:true
    },

    instruction:{
        type:String,
        required:true,
        maxlength:5000
    },

    image:{
        type:String,
        required:true
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true 
    },

    likes:{
        type:[mongoose.Schema.Types.ObjectId],
        default:[]
    },

    comments:[
        {
            content:{
                type:String,
                required:true,
                maxlength:500
            },
            author:{
                type: mongoose.Schema.Types.ObjectId,
                required:true,
                ref:"User"
            }
        }
    ]
    
},{ versionKey: false })

export const Recipe = mongoose.model("Recipe",schema)