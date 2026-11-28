import express from 'express'
import passport,{ requireAuth} from '../validation/authenticate.js'
import { home, recipes, getRecipe, deleteRecipe , addRecipe ,
        updateRecipe, likeRecipe, addComment, deleteComment } from '../controller/recipeController.js'
import {signUp,  login, logout} from '../controller/userController.js'
import multer from "multer";

const upload = multer({ dest: "uploads/" })

const router = express()

router.get('/',home)

router.get('/api/recipes',recipes)

router.get('/api/recipe/:id',getRecipe)

router.post('/api/signup',signUp)

router.post('/api/login', passport.authenticate('local'), login)

router.post('/api/recipe',requireAuth ,upload.single("image"), addRecipe)

router.patch('/api/recipe/:id',requireAuth , updateRecipe)

router.delete('/api/recipe/:id', requireAuth, deleteRecipe)

router.get('/api/logout',logout)

router.post('/api/recipe/:id/like', requireAuth, likeRecipe)

router.post('/api/recipe/:id/comment', requireAuth, addComment)

router.delete('/api/recipe/:id/:commentId', requireAuth, deleteComment)

router.get("/api/me", (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ msg: "Not logged in" });
  }

  res.json({
    _id: req.user._id,
    username: req.user.username,
    email: req.user.email,
    role: req.user.role
  });
});

export default router