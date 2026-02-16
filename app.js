require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { ApolloServer } = require("apollo-server-express");

const connectMongoDB = require("./database/mongoConnection");
const typeDefs = require("./graphql/schema");
const resolvers = require("./graphql/resolvers");

const app = express();
app.use(cors());
app.use(express.json());

async function startApp() {
  try {
    await connectMongoDB();

    const server = new ApolloServer({
      typeDefs,
      resolvers,
      introspection: true
    });

    await server.start();
    server.applyMiddleware({ app });

    app.listen(process.env.PORT, () => {
      console.log(
        "Server running at http://localhost:" +
          process.env.PORT +
          "/graphql"
      );
    });
  } catch (error) {
    console.error("Server failed to start:", error);
  }
}

startApp();

