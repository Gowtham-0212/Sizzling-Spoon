import { useEffect, useState } from "react";
import { useParams,useNavigate } from "react-router-dom";
import './recipeDetails.css'
import { useAuth } from "../../context/AuthContext";

export default function RecipeDetails() {
  const { id } = useParams();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [likeError, setLikeError] = useState("");
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState("");
  const [editForm, setEditForm] = useState({
    title: "",
    time: "",
    ingredients: "",
    instruction: "",
    image: "",
  });

  const {currentUser} = useAuth()

  useEffect(() => {
    getRecipe() .catch(console.error) .finally( ()=> setLoading(false) )
  }, [id])

  const navigate = useNavigate();

  function startEditing() {
  setEditForm({
    title: recipe.title || "",
    time: recipe.time || "",
    ingredients: (recipe.ingredients || []).join("\n"),
    instruction: recipe.instruction || "",
    image: recipe.image || "",
  });
  setEditError("");
  setEditing(true);
}

function handleEditChange(event) {
  const { name, value } = event.target;
  setEditForm((current) => ({ ...current, [name]: value }));
}

async function saveRecipe(event) {
  event.preventDefault();
  setEditError("");

  try {
    const response = await fetch(`https://sizzling-spoon.onrender.com/api/recipe/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editForm.title.trim(),
        time: Number(editForm.time),
        ingredients: editForm.ingredients
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        instruction: editForm.instruction.trim(),
        image: editForm.image.trim(),
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.msg || "Could not update recipe.");
    }

    // Handles either a full recipe response or { msg: "..." }
    setRecipe(result.title ? result : {
      ...recipe,
      ...JSON.parse(JSON.stringify({
        title: editForm.title.trim(),
        time: Number(editForm.time),
        ingredients: editForm.ingredients.split("\n").map((item) => item.trim()).filter(Boolean),
        instruction: editForm.instruction.trim(),
        image: editForm.image.trim(),
      })),
    });

    setEditing(false);
  } catch (error) {
    setEditError(error.message);
  }
}

async function deleteRecipe() {
  if (!window.confirm("Delete this recipe?")) return;

  try {
    const response = await fetch(
      `https://sizzling-spoon.onrender.com/api/recipe/${id}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.msg || "Could not delete recipe.");
    }

    navigate("/api/recipes");
  } catch (error) {
    setLikeError(error.message);
  }
}

function getImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `https://sizzling-spoon.onrender.com${image.startsWith("/") ? "" : "/"}${image}`;
}

async function postLike() {
  try {
    const response = await fetch(
      `https://sizzling-spoon.onrender.com/api/recipe/${id}/like`,
      {
        method: "POST",
        credentials: "include",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        response.status === 401
          ? "Please log in to like this recipe."
          : result.msg || "Could not update like."
      );
    }

    setRecipe((current) => ({
      ...current,
      likes: result.likes,
    }));
  } catch (error) {
    setLikeError(error.message);
  }
}

  async function getRecipe() {
      try {
        const response = await fetch(
          `https://sizzling-spoon.onrender.com/api/recipe/${id}`,
          { credentials: "include" }
        );

        if (!response.ok) {
          throw new Error("Recipe not found");
        }

        const data = await response.json();
        setRecipe(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }

  async function addcomment() {

  const content = commentText.trim();
  if (!content) return;

  try {
    setCommentError("");

    const response = await fetch(
      `https://sizzling-spoon.onrender.com/api/recipe/${id}/comment`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      }
    );

    if (!response.ok) {
      throw new Error(response.status === 401 ? "Please log in to comment." : "Could not post comment.");
    }

    const newComment = await response.json();

    setRecipe((current) => ({
      ...current,
      comments: [...(current.comments || []), newComment],
    }));
    setCommentText("");
    getRecipe();
  } catch (error) {
    setCommentError(error.message);
  }
}

async function deleteComment(commentId) {
  try {
    setCommentError("");

    const response = await fetch(
      `https://sizzling-spoon.onrender.com/api/recipe/${id}/${commentId}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error(
        response.status === 401
          ? "Please log in to delete this comment."
          : "Could not delete comment."
      );
    }

    setRecipe((current) => ({
      ...current,
      comments: current.comments.filter(
        (comment) => comment._id !== commentId
      ),
    }));
  } catch (error) {
    setCommentError(error.message);
  }
}

  if (loading) return <p>Loading recipe...</p>;
  if (!recipe) return <p>Recipe not found.</p>;

  return ( <>
  
    <div className="recipe-details">
      <div className="recipe-title-row">
              <h1>{recipe.title}</h1>

              {currentUser &&
                  (String(recipe.owner?._id ?? recipe.owner) === String(currentUser._id) ||
                    currentUser.role === "admin") && (<>
                  <button
                    type="button"
                    className="edit-recipe-btn"
                    onClick={startEditing} >
                      Edit Recipe
                  </button>
                  <button
                    type="button"
                    className="delete-recipe-btn"
                    onClick={deleteRecipe}
                  >
                    Delete Recipe
                  </button> </>
                )}
      </div>

            {  editing && (
        <form className="edit-recipe-form" onSubmit={saveRecipe}>
          <label>
            Title
            <input name="title" value={editForm.title} onChange={handleEditChange} required />
          </label>

          <label>
            Time in minutes
            <input name="time" type="number" min="1" value={editForm.time} onChange={handleEditChange} required />
          </label>

          <label>
            Ingredients (one per line)
            <textarea name="ingredients" value={editForm.ingredients} onChange={handleEditChange} rows={5} required />
          </label>

          <label>
            Instructions
            <textarea name="instruction" value={editForm.instruction} onChange={handleEditChange} rows={5} required />
          </label>

          <label>
            Image URL or uploaded image path
            <input name="image" value={editForm.image} onChange={handleEditChange} />
          </label>

          {editError && <p role="alert">{editError}</p>}

          <button type="submit">Save Changes</button>
          <button type="button" onClick={() => setEditing(false)}>Cancel</button>
        </form>
      )}

      <img src={getImageUrl(recipe.image)} alt={recipe.title} />

      <p>By {recipe.owner?.username || "Unknown"}</p>

      <h2>Ingredients</h2>
      <ul>
        {recipe.ingredients.map((ingredient, index) => (
          <li key={index}>{ingredient}</li>
        ))}
      </ul>

      <h2>Instructions</h2>
      <p>{recipe.instruction}</p>

    <div className="recipe-actions">
        <button className="like-btn" onClick={postLike}>
          ❤️ {recipe.likes?.length || 0} Likes
        </button>
        {likeError && <p className="like-error" role="alert">{likeError}</p>}
    </div>

    <section className="comments-section">
        <h2>Comments ({recipe.comments?.length || 0})</h2>

        <div className="comment-form">
          <textarea
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Share your thoughts about this recipe..."
                rows={3}
              />

              <button type="button" onClick={addcomment}>
                Post Comment
              </button>

              {commentError && <p role="alert">{commentError}</p>}
        </div>

        <div className="comments-list">
            {recipe.comments?.map((comment) => (
              <div className="comment-card" key={comment._id}>
                <h4>{comment.author?.username || "Unknown"}</h4>

                <p>{comment.content}</p>

                {currentUser && (
                  (comment.author?._id === currentUser._id ||
                    currentUser.role === "admin") && (
                    <button
                      className="delete-comment"
                      onClick={() => deleteComment(comment._id)}
                    >
                      Delete
                    </button>
                  )
                )}
              </div>

            ))}
        </div>
    </section>

    </div>
</>
  );
}