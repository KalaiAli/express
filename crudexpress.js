import express from "express";
import { readFile, writeFile } from "node:fs/promises";

const app = express();
const PORT = 3000;

const filePath = new URL("./users.json", import.meta.url);

// Middleware: Read JSON request bodies
app.use(express.json());

// Read users from JSON file
let users = JSON.parse(await readFile(filePath, "utf8"));

// Save users to JSON file
async function saveUsers() {
  await writeFile(filePath, JSON.stringify(users, null, 2));
}

//1- Createan API that adds a newuser to your users stored in a JSONfile.(users.json)
// ---------------------- CREATE USER ---------------------------------------------
// POST /users                        //  checked  OK
app.post("/users", async (req, res) => {
  const data = req.body;

  const userExists = users.some((user) => user.email === data.email);

  if (userExists) {
    return res.status(409).json({ message: "Email already exists" });
  }

  const newId = Math.max(0, ...users.map((user) => user.id || 0)) + 1;

  users.push({ ...data, id: newId });

  await saveUsers();

  return res.status(201).json({
    message: "User added successfully",
  });
});

//2- Createan API that updates an existinguser's name,age,or email byt heir ID.The user IDs hould beretrieved from the params
// ---------------------- UPDATE USER ---------------------------------------------------------------------------------------
// PATCH /user/:id                              checked  OK
app.patch("/user/:id", async (req, res) => {
  const id = Number(req.params.id);

  const userIndex = users.findIndex((user) => user.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  users[userIndex] = {
    ...users[userIndex],
    ...req.body,
    id: users[userIndex].id,
  };

  await saveUsers();

  return res.json({
    message: "User updated successfully",
    user: users[userIndex],
  });
});

//3- Create an API that deletes a User byID.The user id should be retrieved from either the request body or optional params.
// ---------------------- DELETE USER BY ID (URL params OR request body) ----------------------
// DELETE /user/:id                checked  OK

app.delete(["/user", "/user/:id"], async (req, res) => {
  // Get ID from URL params or request body
  const id = Number(req.params.id ?? req.body.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  // Find user
  const userIndex = users.findIndex((user) => user.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  // Delete user
  users.splice(userIndex, 1);

  // Update JSON file
  await saveUsers();

  return res.json({ message: "User deleted successfully" });
});

//4- Createan API that gets a user by their name.The name will be provided as aqueryparameter.
// ---------------------- GET USER BY NAME ----------------------
// GET /user/getByName?name=Ahmed             checked  OK
app.get("/user/getByName", (req, res) => {
  const name = req.query.name;

  if (!name) {
    return res.status(400).json({ message: "Please provide a name" });
  }

  const user = users.find(
    (user) => user.name.toLowerCase() === name.toLowerCase(),
  );

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json(user);
});

//5- Create an API that gets all users from the JSON file.
// ---------------------- GET ALL USERS ----------------------
// GET /users                                    checked  OK
app.get("/users", (req, res) => {
  console.log("here");
  return res.json(users);
});

//6- Create an API that filters users by minimum age.
// ---------------------- GET USER BY MIN AGE ----------------------
// GET/user/filter             checked  OK
app.get("/user/filter", (req, res) => {
  const age = Number(req.query.age);

  console.log("Age:", age);

  if (req.query.age === undefined) {
    return res.status(400).json({
      message: "No Age Given",
    });
  }

  if (!Number.isInteger(age)) {
    return res.status(400).json({
      message: "Value Of age Shoulb be Integer",
    });
  }
  if (age < 1) {
    return res.status(400).json({
      message: "Invalid Value of Age",
    });
  }

  const filteredUsers = users.filter((user) => user.age <= age);

  return res.json(filteredUsers);
});

//7 - Create an API that gets User by ID.
// ---------------------- GET ONE USER BY ID ----------------------
// GET /user/:id                              checked  OK
app.get("/user/:id", (req, res) => {
  const id = Number(req.params.id);

  const user = users.find((user) => user.id === id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json(user);
});

// ---------------------- 404 NOT FOUND ----------------------
app.use((req, res) => {
  res.status(404).json({ message: "URL not found" });
});

// ---------------------- START SERVER ----------------------
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
