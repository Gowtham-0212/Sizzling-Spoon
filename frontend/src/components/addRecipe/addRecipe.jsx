import { useState } from "react";
import { useNavigate } from "react-router-dom";
import './addRecipe.css'

const initialForm = {
  title: "",
  time: "",
  ingredients: "",
  instruction: "",
  image: "",
};

export default function AddRecipe() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState('')
  const [imageFile, setImageFile] = useState(null);
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

   const formData = new FormData();
  formData.append("title", form.title.trim());
  formData.append("time", form.time);
  formData.append(
    "ingredients",
    JSON.stringify(
      form.ingredients
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );
  formData.append("instruction", form.instruction.trim());

  if (imageFile) {
    formData.append("image", imageFile);
  }

  try{
      const response = await fetch("https://sizzling-spoon.onrender.com/api/recipe", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Please log in to add a recipe."
            : "Could not add recipe."
        );
      }

      const savedRecipe = await response.json();
      setSuccess("Successfully Added your Recipe.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
  <>
    {success ? <h1 className="add-success"> {success} </h1> :

    <main className="add-recipe">
      <h1>Add My Recipe</h1>

      <form onSubmit={handleSubmit}>
        <label>
          Recipe title
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Lime Green Chicken"
            required
          />
        </label>

        <label>
          Preparation time (minutes)
          <input
            name="time"
            type="number"
            min="1"
            value={form.time}
            onChange={handleChange}
            placeholder="45"
            required
          />
        </label>

        <label>
          Ingredients
          <textarea
            name="ingredients"
            value={form.ingredients}
            onChange={handleChange}
            placeholder={"2 chicken breasts\n1 lemon\n2 tbsp olive oil"}
            rows={6}
            required
          />
          <small>Enter one ingredient per line.</small>
        </label>

        <label>
          Instructions
          <textarea
            name="instruction"
            value={form.instruction}
            onChange={handleChange}
            rows={6}
            placeholder="Describe how to prepare the recipe..."
            required
          />
        </label>

        <label>
          Choose a recipe photo
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setImageFile(event.target.files[0] || null)}
          />
        </label>

        {error && <p role="alert">{error}</p>}

        <button type="submit">Add Recipe</button>

      </form>
    </main> }
</>
  );
}