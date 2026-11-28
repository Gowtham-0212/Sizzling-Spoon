import { Recipe } from "../model/recipeModel.js"
import mongoose from "mongoose"
import {User} from '../model/userModel.js'
import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, callback) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    callback(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith("image/")) callback(null, true);
    else callback(new Error("Please upload an image."));
  },
});

export const home = 
    (req,res,next) =>{
        res.json({msg:"Home Page."})
}

export const recipes = 
    async (req,res,next) =>{
        try{
            const {filter,value} = req.query
            if(filter && value) {
                const result = await Recipe.find({ 
                    [filter] : { $regex: value.trim(), $options: "i" } })
                return res.json(result)
            }
            const data = await Recipe.find().populate("owner")
            return res.json(data)
        } catch(err){
            console.log(err)
        }
        
}

export const getRecipe = 
    async (req,res,next) =>{
        try{
            const {id} = req.params
            if (!mongoose.isValidObjectId(id)) 
                return res.status(400).json({ msg: `Invalid recipe ID: ${id}` })

            const got = await Recipe.findById(id).populate("owner").populate("comments.author");
            if(!got)
                return res.status(404).json({msg:`No recipe with ${id}.`})
            
            return res.json(got)
        } catch(err){
            console.log(err)
        }
        
}

export const deleteRecipe = 
    async (req,res,next) =>{
        try{
            const {id} = req.params
            if(!mongoose.isValidObjectId(id))
                return res.status(400).json({ msg: "Invalid recipe ID."})
            const recipe = await Recipe.findById(id)
            if(!recipe)
                return res.status(400).json({msg:"No Recipe found."})

            const isOwner = recipe.owner.toString() === req.user._id.toString();
            const isAdmin = req.user.role === "admin";

            if (!isOwner && !isAdmin)  
                return res.status(403).json({ msg: "You can't delete this recipe." }) 

            await recipe.deleteOne();
            res.json({msg:`Successfully Deleted.`})
        }catch(err){
            res.json(err) }
}

export const addRecipe = async (req, res, next) => {
  try {
    const { title, time, ingredients, instruction } = req.body;

    if (!title || !time || !ingredients || !instruction || !req.file) {
      return res.status(400).json({ msg: "All details and a photo are required." });
    }

    const parsedIngredients = JSON.parse(ingredients);

    const recipe = await Recipe.create({
      title,
      time: Number(time),
      ingredients: parsedIngredients,
      instruction,
      image: `/uploads/${req.file.filename}`,
      owner: req.user._id,
    });

    return res.status(201).json(recipe);
  } catch (err) {
    return next(err);
  }
};

export const updateRecipe = 
    async (req, res, next) => {
  try {
    const editableFields = [ "title", "time", "ingredients", "instruction", "image" ]
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) 
      return res.status(400).json({ msg: "Invalid recipe ID." }) 

    const recipe = await Recipe.findById(id)

    if (!recipe) 
      return res.status(404).json({ msg: "Recipe not found." })

    const isOwner = recipe.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        msg: "You can't update this recipe.", });
    }

    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([field]) =>
        editableFields.includes(field)  ) )

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        msg: "No editable recipe fields were provided.", }) }

    Object.assign(recipe, updates);
    await recipe.save();
    return res.json({msg: "Successfully updated your recipe." });
  } catch (err) {
    next(err)  }
}

export const likeRecipe = 
    async (req,res,next) =>{
    const {id} = req.params
    if (!mongoose.isValidObjectId(id)) 
        return res.status(400).json({ msg: "Invalid recipe ID." }) 

    const data = await Recipe.findById(id)

    if (!data) 
        return res.status(404).json({ msg: "Recipe not found." })

    if(data.likes.some( id => id.equals(req.user._id) )) 
    {
        data.likes.pull(req.user._id)
    }
    else{
        data.likes.push(req.user._id)
    }
    await data.save()
    
    return res.json({msg:"Like status updated.",likes: data.likes})
}

export const addComment = 
    async (req,res,next) =>{
    const {id} = req.params
    const {content} = req.body

    if(!mongoose.isValidObjectId(id))
        return res.status(400).json({ msg: "Invalid recipe ID." }) 

    const data = await Recipe.findById(id)

    if(!data)
        return res.status(404).json({ msg: "Recipe not found." })

    if( !content || !content.trim())
        return res.status(404).json({ msg: "Comment can't be empty." })

    data.comments.push(
        {
            content,
            author:req.user._id
        }
    )
    data.save()

    return res.json({msg:"Successfully posted your comment.",comment: data.comments})

}

export const deleteComment = 
    async (req,res,next) =>{
    const {id,commentId} = req.params

    if (!mongoose.isValidObjectId(id)) 
        return res.status(400).json({ msg: "Invalid recipe ID." }) 

    const data = await Recipe.findById(id)

    if (!data) 
        return res.status(404).json({ msg: "Recipe not found." })

    const comment = data.comments.id(commentId)

    if( !comment )
        return res.status(404).json({msg:"Comment not found."})

    if(!comment.author.equals(req.user._id) && req.user.role !== 'admin') 
        return res.status(403).json({error:"You cant delete this comment."})

    data.comments.pull(commentId)

    data.save()

    return res.json({msg:'Successfully deleted your comment.'})
}