import Navbar from "./components/navbar/Navbar"
import RecipeDetails from "./components/recipeDetails/recipeDetails"
import Recipes from './components/recipes/Recipes'
import Signup from "./components/signUp/signUp"
import Login from "./components/login/Login"
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import AddRecipe from "./components/addRecipe/addRecipe"
import Home from "./components/home/Home"
import Footer from "./components/footer/Footer"

function App() {

  return (
    <>
      <BrowserRouter>

         <Navbar/>

         <Routes>

            <Route path='/' element = { <Home/> } />

            <Route path="/api/recipes" element= { <Recipes/> } />

            <Route path="/api/recipe/:id" element={<RecipeDetails />} />

            <Route path="/api/signup" element={<Signup />} />

            <Route path="/api/login" element={<Login />} />

            <Route path='/api/recipe' element ={<AddRecipe/>}/>

         </Routes>

         <Footer/>

      </BrowserRouter>
      
    </>
  )
}

export default App
