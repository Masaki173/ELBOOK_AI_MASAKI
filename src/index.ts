import express from "express";
import { pool } from "./db";

const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));

app.get("/books", async (req, res) => {
  const [rows] = await pool.query(
    "SELECT summary_id, title, author, isbn, first_publish_date, status FROM book_summaries ORDER BY summary_id DESC"
  );

  const books = rows as any[];

  const html = `
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>書籍一覧</title>
      </head>
      <body>
        <h1>書籍一覧</h1>
        <a href="/books/new">新規登録</a>
        <table border="1" cellpadding="8">
          <tr>
            <th>ID</th>
            <th>タイトル</th>
            <th>著者</th>
            <th>ISBN</th>
            <th>状態</th>
            <th>操作</th>
          </tr>
          ${books
            .map(
              (book) => `
                <tr>
                  <td>${book.summary_id}</td>
                  <td>${book.title}</td>
                  <td>${book.author}</td>
                  <td>${book.isbn ?? ""}</td>
                  <td>${book.status}</td>
                  <td>
                    <a href="/books/${book.summary_id}">詳細</a>
                  </td>
                </tr>
              `
            )
            .join("")}
        </table>
      </body>
    </html>
  `;

  res.send(html);
});

app.get("/books/new", (req, res) => {
  res.send(`
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>書籍登録</title>
      </head>
      <body>
        <h1>書籍登録</h1>
        <form action="/books" method="POST">
          <div>
            <label>タイトル</label>
            <input type="text" name="title" required />
          </div>
          <div>
            <label>著者</label>
            <input type="text" name="author" required />
          </div>
          <div>
            <label>ISBN</label>
            <input type="text" name="isbn" />
          </div>
          <div>
            <label>初版発行日</label>
            <input type="date" name="first_publish_date" />
          </div>
          <div>
            <label>状態</label>
            <input type="text" name="status" value="available" />
          </div>
          <button type="submit">登録</button>
        </form>
        <a href="/books">一覧に戻る</a>
      </body>
    </html>
  `);
});

app.post("/books", async (req, res) => {
  const { title, author, isbn, first_publish_date, status } = req.body;

  await pool.execute(
    `INSERT INTO book_summaries (title, author, isbn, first_publish_date, status)
     VALUES (?, ?, ?, ?, ?)`,
    [title, author, isbn || null, first_publish_date || null, status || "available"]
  );

  res.redirect("/books");
});

app.get("/books/:id", async (req, res) => {
  const { id } = req.params;

  const [rows] = await pool.execute(
    `SELECT summary_id, title, author, isbn, first_publish_date, cover_image_path, status
     FROM book_summaries
     WHERE summary_id = ?`,
    [id]
  );

  const books = rows as any[];

  if (books.length === 0) {
    return res.status(404).send("書籍が見つかりません");
  }

  const book = books[0];

  res.send(`
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>書籍詳細</title>
      </head>
      <body>
        <h1>書籍詳細</h1>
        <p><strong>ID:</strong> ${book.summary_id}</p>
        <p><strong>タイトル:</strong> ${book.title}</p>
        <p><strong>著者:</strong> ${book.author}</p>
        <p><strong>ISBN:</strong> ${book.isbn ?? ""}</p>
        <p><strong>初版発行日:</strong> ${book.first_publish_date ?? ""}</p>
        <p><strong>状態:</strong> ${book.status}</p>
        <a href="/books">一覧に戻る</a>
      </body>
    </html>
  `);
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${port}`);
});