const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
const port = 3000;

const dbConfig = {
  host: "db",
  user: "root",
  password: "root",
  database: "nodedb",
};

async function getConnection() {
  return mysql.createConnection(dbConfig);
}

async function initializeDatabase() {
  const connection = await getConnection();

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS people (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL
    )
  `);

  await connection.end();
}

async function insertPerson(name) {
  const connection = await getConnection();

  await connection.execute(
    "INSERT INTO people(name) VALUES(?)",
    [name]
  );

  await connection.end();
}

async function listPeople() {
  const connection = await getConnection();

  const [rows] = await connection.execute(
    "SELECT name FROM people ORDER BY id ASC"
  );

  await connection.end();

  return rows;
}

app.get("/", async (req, res) => {
  try {
    await insertPerson("Matheus");

    const people = await listPeople();

    const peopleList = people
      .map((person) => `<li>${person.name}</li>`)
      .join("");

    res.send(`
      <html>
        <head>
          <title>Full Cycle</title>
        </head>
        <body>
          <h1>Full Cycle Rocks!</h1>
          <ul>
            ${peopleList}
          </ul>
        </body>
      </html>
    `);
  } catch (error) {
    console.error(error);
    res.status(500).send("Erro ao conectar com o banco de dados");
  }
});

initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Node.js app running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("Erro ao inicializar banco:", error);
    process.exit(1);
  });