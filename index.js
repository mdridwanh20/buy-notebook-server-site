import express from "express";
import { MongoClient, ObjectId, ServerApiVersion } from "mongodb";
import "dotenv/config";
import cors from "cors";

const app = express();

app.use(express.json()); // ✅ This is needed to parse JSON from POST requests
app.use(cors());

const port = 5000;

const uri = `mongodb+srv://${process.env.MONGODB_DATA_BASE_NAME}:${process.env.MONGODB_DATA_PASS}@cluster0.37zek.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// ✅ Create MongoClient with Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    // ✅ Users collection
    const userCollection = client
      .db("NoteBook-ecommerce-website")
      .collection("users");

    // ✅ Users collection
    const addItemCollection = client
      .db("NoteBook-ecommerce-website")
      .collection("add-items");

    // ✅ POST endpoint to insert a user
    app.post("/users", async (req, res) => {
      try {
        const users = req.body;
        const result = await userCollection.insertOne(users);
        res.status(201).json(result);
      } catch (error) {
        res.status(400).json({ error: error.message });
      }
    });

    // ✅ GET endpoint to find  users
    app.get("/users", async (req, res) => {
      try {
        const users = await userCollection.find().toArray();
        res.json(users);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // get / user / email : specific user fetch
    app.get("/users/:email", async (req, res) => {
      try {
        const email = req.params.email;
        const user = await userCollection.findOne({ email });

        if (!user) return res.status(404).json({ error: "User not found" });

        res.json(user);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // ✅ simple PATCH endpoint to update user role
    app.patch("/users/:id", async (req, res) => {
      const id = req.params.id;
      const role = req.body.role;

      try {
        await userCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { role: role } }
        );

        res.send("user role update");
      } catch (error) {
        res.status(500).send(err.message);
      }
    });

    // delete user from ui by api
    app.delete("/users/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await userCollection.deleteOne({
          _id: new ObjectId(id),
        });

        if (result.deletedCount === 0) {
          return res.status(404).json({ error: "users not found" });
        }

        res.json({ message: "User deleted successfully" });
      } catch (error) {
        res.status(500).json({ error: "this is error from delete users" });
      }
    });

    // ---------------------------------------------- add item
    // POST:
    app.post("/add-item", async (req, res) => {
      try {
        const item = req.body;
        const result = await addItemCollection.insertOne(item);
        res.status(201).json(result);
      } catch (error) {
        res.status(400).json({ error: error.message });
      }
    });

    
    app.get("/add-item", async (req, res) => {
      try {
        const item = await addItemCollection.find().toArray();
        res.json(item);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });


    // delete add item from ui by api
    app.delete("/add-item/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await addItemCollection.deleteOne({
          _id: new ObjectId(id),
        });

        if (result.deletedCount === 0) {
          return res.status(404).json({ error: "add item not found" });
        }

        res.json({ message: "Delete deleted successfully" });
      } catch (error) {
        res.status(500).json({ error: "this is error from delete add item" });
      }
    });



    
    // update add-item product
    app.patch("/add-item/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const updateItem = req.body;

        const result = await addItemCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updateItem }
        );

        if (result.matchedCount === 0) {
          return res.status(404).json({ error: "product not found" });
        }

        res.json({ message: "product update successfully" });
      } catch (error) {
        res.status(500).json({ error: error.message }); // 🔹 এরর হ্যান্ডেল
      }
    });





    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
  } finally {
    // await client.close();
  }
}

run().catch(console.dir);

// ✅ Simple GET endpoint
app.get("/", (req, res) => {
  res.send("This is NoteBook e-commerce website");
});

// ✅ Start server
app.listen(port, () => {
  console.log("Server running on port", port);
});
