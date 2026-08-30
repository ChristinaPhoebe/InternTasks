import "dotenv/config";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { IUser } from "./models/User.js";
import { Post } from "./models/Post.js";
import { Comment } from "./models/Comment.js";

const users = [
  { name: "Alice Johnson", email: "alice@blog.com", password: "alice123" },
  { name: "Bob Smith", email: "bob@blog.com", password: "bob1234" },
  { name: "Carol Davis", email: "carol@blog.com", password: "carol123" },
];

const posts = [
  {
    title: "Getting Started with TypeScript",
    content:
      "TypeScript brings static typing to JavaScript, making large codebases easier to maintain. In this post we explore the basics: types, interfaces and generics.",
    tags: ["typescript", "javascript"],
    category: "Programming",
  },
  {
    title: "A Gentle Introduction to MongoDB",
    content:
      "MongoDB is a document database that stores data in flexible, JSON-like documents. It pairs wonderfully with Node.js and Mongoose for rapid prototyping.",
    tags: ["mongodb", "database"],
    category: "Databases",
  },
  {
    title: "Styling React Apps with Tailwind CSS",
    content:
      "Tailwind CSS lets you style your UI directly inside your markup with utility classes. It is fast, consistent and highly customizable.",
    tags: ["css", "react"],
    category: "Frontend",
  },
];

const comments = [
  "Great post, very helpful!",
  "Thanks for sharing, this cleared things up.",
  "Could you elaborate more on the second point?",
];

const run = async () => {
  const db = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/blog-platform";
  await connectDB(db);

  await Promise.all([User.deleteMany({}), Post.deleteMany({}), Comment.deleteMany({})]);

  const createdUsers: IUser[] = [];
  for (const u of users) {
    createdUsers.push(await User.create(u));
  }
  const [alice, bob, carol] = createdUsers;

  const createdPosts = await Post.insertMany(
    posts.map((p, i) => ({ ...p, author: createdUsers[i % createdUsers.length]._id }))
  );

  const commentDocs = comments.map((content, i) => ({
    content,
    post: createdPosts[i % createdPosts.length]._id,
    author: [bob, carol, alice][i % 3]._id,
  }));
  await Comment.insertMany(commentDocs);

  console.log("Seed complete");
  console.log(`Users: ${createdUsers.map((u) => `${u.email} / ${u.password}`).join(", ")}`);
  process.exit(0);
};

run();
